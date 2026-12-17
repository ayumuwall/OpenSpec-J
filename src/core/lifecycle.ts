/**
 * ライフサイクルアクションは、openspec/config.yaml の `lifecycle:` で
 * ワークフローのフックに割り当てる、名前付きのエージェント向け指示。
 *
 * OpenSpec はフックに設定されたアクションを特定する。実行は呼び出し元の
 * エージェントまたはオーケストレーターが担当する。
 *
 * この読み取り処理は未知のキーを拒否する。`readProjectConfig` とは分けているため、
 * 無効な `lifecycle:` ブロックはライフサイクル設定を使わないコマンドに影響しない。
 */

import { readFileSync } from 'fs';
import { isMap, isScalar, isSeq, parseDocument } from 'yaml';

import { isKebabId } from './id.js';
import { formatConfigYamlError, resolveConfigFilePath, topLevelLifecyclePairs } from './project-config.js';
import {
  findDeclaringProjectRoot,
  isStoreSelectedRoot,
  withStoreFlag,
  type ResolvedOpenSpecRoot,
} from './root-selection.js';
import { shownPath, withUpdateStep, type Preset } from './presets/preset.js';
import { loadLinkedPresets } from './presets/project.js';

/** OpenSpec のスキルが名前で参照する組み込みフック。 */
export const LIFECYCLE_HOOKS = [
  'change.create.before',
  'change.create.completed',
  'change.apply.before',
  'change.apply.completed',
  'change.archive.before',
  'change.archive.completed',
] as const;

export const LIFECYCLE_MODES = ['suggest', 'auto'] as const;
export type LifecycleMode = (typeof LIFECYCLE_MODES)[number];

const CUSTOM_HOOK_PREFIX = 'custom.';
const LIFECYCLE_KEYS = ['actions', 'triggers'];
const ACTION_KEYS = ['instructions', 'title', 'description'];
const TRIGGER_KEYS = ['on', 'action', 'mode'];

export interface LifecycleActionConfig {
  instructions: string;
  title?: string;
  description?: string;
}

export interface LifecycleTriggerConfig {
  on: string;
  action: string;
  mode: LifecycleMode;
}

export interface LifecycleConfig {
  actions: Record<string, LifecycleActionConfig>;
  triggers: LifecycleTriggerConfig[];
}

/** 呼び出し元へ返す、解決済みのアクション1件。 */
export interface LifecycleActionItem {
  id: string;
  mode: LifecycleMode;
  title: string;
  description?: string;
  instructions: string;
}

export type LifecycleConfigRead =
  | { status: 'unconfigured' }
  | { status: 'ok'; config: LifecycleConfig; filePath: string }
  | { status: 'invalid'; issues: string[]; filePath: string; fix?: string };

/** 指示を読み取った結果に含める `lifecycleError` のデータ。 */
export interface LifecycleError {
  message: string;
  issues: string[];
  fix: string;
}

/**
 * フック名の問題を説明する。有効な場合は null を返す。
 * 組み込みフックと、ケバブケースの区画を使った `custom.<segment>(.<segment>)*` が有効。
 */
export function lifecycleHookProblem(hook: string): string | null {
  if ((LIFECYCLE_HOOKS as readonly string[]).includes(hook)) {
    return null;
  }
  if (hook.startsWith(CUSTOM_HOOK_PREFIX)) {
    const segments = hook.slice(CUSTOM_HOOK_PREFIX.length).split('.');
    if (segments.every((segment) => isKebabId(segment))) {
      return null;
    }
    return `カスタムフック '${hook}' は無効です。'custom.' に続く各区画はケバブケースで指定してください（例: custom.security-review.completed）。`;
  }
  return `フック '${hook}' は見つかりません。組み込みフック（${LIFECYCLE_HOOKS.join(', ')}）か、'custom.' で始まるカスタムフックを指定してください。`;
}

/**
 * ルートの設定ファイルの `lifecycle:` ブロックを厳密に読み取る。
 * ファイルまたは `lifecycle:` がなければ未設定として扱う。
 */
export function readLifecycleConfig(projectRoot: string): LifecycleConfigRead {
  const filePath = resolveConfigFilePath(projectRoot);
  return filePath === null ? { status: 'unconfigured' } : readLifecycleFile(filePath);
}

/** Strict reader for the `lifecycle:` block of a config or preset file. */
function readLifecycleFile(filePath: string): LifecycleConfigRead {
  let doc;
  try {
    doc = parseDocument(readFileSync(filePath, 'utf-8'), { uniqueKeys: false });
  } catch (error) {
    return {
      status: 'invalid',
      issues: [`${filePath} を読み取れませんでした（${error instanceof Error ? error.message : String(error)}）。`],
      filePath,
    };
  }
  if (doc.errors.length > 0) {
    return {
      status: 'invalid',
      issues: [`${filePath} を解析できませんでした（${formatConfigYamlError(doc.errors[0])}）。`],
      filePath,
    };
  }

  const lifecyclePairs = topLevelLifecyclePairs(doc);
  if (lifecyclePairs.length === 0) {
    return { status: 'unconfigured' };
  }
  if (lifecyclePairs.length > 1) {
    return {
      status: 'invalid',
      issues: [
        `${filePath} の最上位キー 'lifecycle' が重複しています。すべてのアクションとトリガーを1つの 'lifecycle:' ブロックにまとめてください。`,
      ],
      filePath,
    };
  }

  let raw: Record<string, unknown>;
  try {
    raw = doc.toJS() as Record<string, unknown>;
  } catch (error) {
    // 解決できないエイリアスや過剰なエイリアス展開は、この読み込みの時点で失敗する。
    return {
      status: 'invalid',
      issues: [`${filePath} を読み込めませんでした（${formatConfigYamlError(error)}）。`],
      filePath,
    };
  }

  const issues: string[] = [];
  collectDuplicateKeys(lifecyclePairs[0].value, 'lifecycle', issues);

  const lifecycle = raw.lifecycle;
  let config: LifecycleConfig = { actions: Object.create(null), triggers: [] };
  if (lifecycle !== null && !isPlainObject(lifecycle)) {
    issues.push(`lifecycle は 'actions' と 'triggers' を持つマッピングにしてください。`);
  } else if (isPlainObject(lifecycle)) {
    const extra = unknownKeys(lifecycle, LIFECYCLE_KEYS);
    if (extra.length > 0) {
      issues.push(`lifecycle に未対応のキーがあります（${extra.join(', ')}）。使用できるキーは ${LIFECYCLE_KEYS.join(', ')} です。`);
    }
    const actions = validateActions(lifecycle.actions, issues);
    const triggers = validateTriggers(lifecycle.triggers, new Set(Object.keys(actions)), issues);
    config = { actions, triggers };
  }

  return issues.length > 0
    ? { status: 'invalid', issues, filePath }
    : { status: 'ok', config, filePath };
}

/**
 * 解決済みルートのライフサイクル設定。ストアを選んだ場合はストア側の設定を使う。
 * ストアを指すリポジトリ側の設定とは統合しない。参照元の設定に `lifecycle:` が
 * ある場合は、黙って無視せず、無効な設定として報告する。
 */
export function readLifecycleConfigForRoot(
  root: ResolvedOpenSpecRoot,
  startPath: string = process.cwd()
): LifecycleConfigRead {
  if (isStoreSelectedRoot(root)) {
    const pointerRepo = findDeclaringProjectRoot(root.storeId, startPath);
    const filePath = pointerRepo ? resolveConfigFilePath(pointerRepo) : null;
    if (filePath && hasLifecycleKey(filePath)) {
      return {
        status: 'invalid',
        issues: [
          `${filePath} はストア '${root.storeId}' を参照する設定です。lifecycle: ブロックをストア（${root.path}）の openspec/config.yaml へ移してください。`,
        ],
        filePath,
      };
    }
  }
  return readLifecycleConfig(root.path);
}

/** Strict reader for the `lifecycle:` block of a preset. */
export function readPresetLifecycle(preset: Preset): LifecycleConfigRead {
  const { collection } = preset;
  const read = readLifecycleFile(preset.filePath);
  if (read.status === 'unconfigured' || !collection.downloaded) {
    return read;
  }
  const filePath = shownPath(preset.filePath, collection);
  return read.status === 'ok'
    ? { ...read, filePath }
    : { ...read, filePath, fix: withUpdateStep(`${filePath} の lifecycle を修正してください。`, collection) };
}

/**
 * Lifecycle config for a change that uses a preset: the preset's actions and
 * triggers, followed by the project's.
 *
 * @param read - The preset's lifecycle config
 */
export function combineLifecycleConfigs(
  preset: Preset,
  read: LifecycleConfigRead,
  project: LifecycleConfigRead
): LifecycleConfigRead {
  if (read.status === 'invalid' || project.status === 'unconfigured') {
    return read;
  }
  if (project.status === 'invalid' || read.status === 'unconfigured') {
    return project;
  }

  const shared = Object.keys(read.config.actions).filter((id) => id in project.config.actions);
  if (shared.length > 0) {
    const names = shared.map((id) => `'${id}'`).join(', ');
    return {
      status: 'invalid',
      issues: shared.map(
        (id) => `アクション '${id}' が ${read.filePath} と ${project.filePath} の両方にあります。`
      ),
      filePath: project.filePath,
      fix:
        `${read.filePath} または ${project.filePath} のどちらかで ${names} を改名または削除してください。` +
        (preset.collection.downloaded
          ? " リンク済みのプリセットを変更した場合は、続けて次を実行してください: openspec preset update"
          : ''),
    };
  }
  return {
    status: 'ok',
    config: {
      actions: Object.assign(Object.create(null), read.config.actions, project.config.actions),
      triggers: [...read.config.triggers, ...project.config.triggers],
    },
    filePath: project.filePath,
  };
}

/**
 * Checks the lifecycle config of a project and every preset it links. Returns
 * the problems it finds, or null if there's no lifecycle config to check.
 */
export function checkLifecycleConfigs(
  root: ResolvedOpenSpecRoot,
  startPath: string = process.cwd()
): string[] | null {
  const project = readLifecycleConfigForRoot(root, startPath);
  const issues = project.status === 'invalid' ? [...project.issues] : [];
  let configured = project.status !== 'unconfigured';

  for (const preset of loadLinkedPresets(root.path)) {
    const read = readPresetLifecycle(preset);
    configured ||= read.status !== 'unconfigured';
    const combined = project.status === 'ok' ? combineLifecycleConfigs(preset, read, project) : read;
    if (read.status === 'invalid') {
      issues.push(...read.issues.map((issue) => `Preset '${preset.name}' (${read.filePath}): ${issue}`));
    } else if (combined.status === 'invalid') {
      issues.push(...combined.issues);
    }
  }
  return configured ? issues : null;
}

/** フックに設定されたアクションをトリガー順に返す。該当しなければ空配列。 */
export function resolveLifecycleActions(
  config: LifecycleConfig,
  hook: string
): LifecycleActionItem[] {
  return config.triggers
    .filter((trigger) => trigger.on === hook)
    .map((trigger) => {
      const action = config.actions[trigger.action];
      return {
        id: trigger.action,
        mode: trigger.mode,
        title: action.title ?? trigger.action,
        ...(action.description !== undefined ? { description: action.description } : {}),
        instructions: action.instructions,
      };
    });
}

export function toLifecycleError(
  read: Extract<LifecycleConfigRead, { status: 'invalid' }>,
  root: ResolvedOpenSpecRoot
): LifecycleError {
  return {
    message: `${read.filePath} のライフサイクル設定が無効です（問題 ${read.issues.length} 件）。ライフサイクルアクションは読み込まれませんでした。`,
    issues: read.issues,
    fix:
      read.fix ??
      `${read.filePath} の lifecycle: を修正し、${withStoreFlag(root, 'openspec lifecycle actions')} で確認してください。`,
  };
}

// -----------------------------------------------------------------------------
// 組み込み操作の指示に含める情報（openspec instructions <operation>）
// -----------------------------------------------------------------------------

export type LifecycleOperation = 'create' | 'apply' | 'archive';
const CHECKPOINTS = ['before', 'completed'] as const;

export interface OperationLifecycle {
  before?: LifecycleActionItem[];
  completed?: LifecycleActionItem[];
  handling: string;
}

export interface OperationLifecycleFields {
  lifecycle?: OperationLifecycle;
  lifecycleError?: LifecycleError;
}

function describeHandling(
  operation: LifecycleOperation,
  { before, completed }: Omit<OperationLifecycle, 'handling'>
): string {
  const parts: string[] = [];
  if (before) {
    parts.push('この操作でファイルを変更する前に、`before` アクションを一度だけ処理します。');
  }
  if (completed) {
    parts.push(
      operation === 'create'
        ? '`openspec new change` が成功した後、計画用アーティファクトを書き込む前に `completed` アクションを一度だけ処理します。'
        : '操作が完了した後、`completed` アクションを一度だけ処理します。'
    );
  }
  parts.push('表示順に処理してください。');
  const modes = new Set([...(before ?? []), ...(completed ?? [])].map((action) => action.mode));
  if (modes.has('suggest')) {
    parts.push(
      '`suggest`：アクションのタイトルと説明を示して実行するか確認します。利用者の回答を待ち、その間は後続のアクションやファイル変更を含め、ほかの作業を進めません。同意を得た場合にだけ指示に従います。'
    );
  }
  if (modes.has('auto')) {
    parts.push(
      '`auto`：事前の確認なしで指示に従います。通常のツール権限に従ってください。'
    );
  }
  return parts.join(' ');
}

/**
 * 解決済みルートと変更が使うプリセット（あれば）に基づく操作指示に含める任意の `lifecycle`、`lifecycleError` フィールド。
 * 操作のフックに該当するトリガーがなければ、どちらも省略する。
 */
export function loadOperationLifecycle(
  root: ResolvedOpenSpecRoot,
  operation: LifecycleOperation,
  startPath: string = process.cwd(),
  preset?: Preset
): OperationLifecycleFields {
  const project = readLifecycleConfigForRoot(root, startPath);
  const read = preset
    ? combineLifecycleConfigs(preset, readPresetLifecycle(preset), project)
    : project;
  if (read.status === 'unconfigured') {
    return {};
  }
  if (read.status === 'invalid') {
    return { lifecycleError: toLifecycleError(read, root) };
  }

  const lifecycle: Omit<OperationLifecycle, 'handling'> = {};
  for (const checkpoint of CHECKPOINTS) {
    const actions = resolveLifecycleActions(read.config, `change.${operation}.${checkpoint}`);
    if (actions.length > 0) {
      lifecycle[checkpoint] = actions;
    }
  }
  if (Object.keys(lifecycle).length === 0) {
    return {};
  }
  return { lifecycle: { ...lifecycle, handling: describeHandling(operation, lifecycle) } };
}

// -----------------------------------------------------------------------------
// 設定の検証
// -----------------------------------------------------------------------------

/** AST を直接調べるため、lifecycle: に壊れたエイリアスがあってもキーを検出できる。 */
function hasLifecycleKey(filePath: string): boolean {
  let content: string;
  try {
    content = readFileSync(filePath, 'utf-8');
  } catch {
    return false;
  }
  return topLevelLifecyclePairs(parseDocument(content, { uniqueKeys: false })).length > 0;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function unknownKeys(value: Record<string, unknown>, allowed: string[]): string[] {
  return Object.keys(value).filter((key) => !allowed.includes(key));
}

/** `node` 内の同じマッピングで重複しているキーをすべて報告する。 */
function collectDuplicateKeys(node: unknown, at: string, issues: string[]): void {
  if (isMap(node)) {
    const seen = new Set<string>();
    for (const pair of node.items) {
      const key = isScalar(pair.key) ? String(pair.key.value) : String(pair.key);
      if (seen.has(key)) {
        issues.push(
          at === 'lifecycle.actions'
            ? `lifecycle.actions のアクション ID '${key}' が重複しています。`
            : `${at} のキー '${key}' が重複しています。`
        );
      }
      seen.add(key);
      collectDuplicateKeys(pair.value, `${at}.${key}`, issues);
    }
  } else if (isSeq(node)) {
    node.items.forEach((item, index) => collectDuplicateKeys(item, `${at}[${index}]`, issues));
  }
}

function validateActions(raw: unknown, issues: string[]): Record<string, LifecycleActionConfig> {
  const actions: Record<string, LifecycleActionConfig> = Object.create(null);
  if (raw === undefined || raw === null) {
    return actions;
  }
  if (!isPlainObject(raw)) {
    issues.push(`lifecycle.actions はアクション ID とアクションを対応付けるマッピングにしてください。`);
    return actions;
  }

  for (const [id, value] of Object.entries(raw)) {
    const at = `lifecycle.actions.${id}`;
    if (!isKebabId(id)) {
      issues.push(`アクション ID '${id}' は無効です。ケバブケースで指定してください（例: requirements-review）。`);
    }
    if (!isPlainObject(value)) {
      issues.push(`${at} は 'instructions' フィールドを持つマッピングにしてください。`);
      continue;
    }
    const extra = unknownKeys(value, ACTION_KEYS);
    if (extra.length > 0) {
      issues.push(`${at} に未対応のキーがあります（${extra.join(', ')}）。使用できるキーは ${ACTION_KEYS.join(', ')} です。`);
    }
    const { instructions, title, description } = value;
    if (typeof instructions !== 'string' || instructions.trim().length === 0) {
      issues.push(`${at}.instructions は必須です。空でない文字列を指定してください。`);
    }
    for (const [field, fieldValue] of [['title', title], ['description', description]] as const) {
      if (fieldValue !== undefined && (typeof fieldValue !== 'string' || fieldValue.trim().length === 0)) {
        issues.push(`${at}.${field} を指定する場合は、空でない文字列を指定してください。`);
      }
    }
    if (typeof instructions === 'string') {
      actions[id] = {
        instructions: instructions.trim(),
        ...(typeof title === 'string' && title.trim() ? { title: title.trim() } : {}),
        ...(typeof description === 'string' && description.trim()
          ? { description: description.trim() }
          : {}),
      };
    }
  }
  return actions;
}

function validateTriggers(
  raw: unknown,
  actionIds: Set<string>,
  issues: string[]
): LifecycleTriggerConfig[] {
  const triggers: LifecycleTriggerConfig[] = [];
  if (raw === undefined || raw === null) {
    return triggers;
  }
  if (!Array.isArray(raw)) {
    issues.push(`lifecycle.triggers はトリガーのリストにしてください。`);
    return triggers;
  }

  const seenPairs = new Set<string>();
  raw.forEach((value, index) => {
    const at = `lifecycle.triggers[${index}]`;
    if (!isPlainObject(value)) {
      issues.push(`${at} は 'on'、'action'、'mode' を持つマッピングにしてください。`);
      return;
    }
    if ('policy' in value) {
      issues.push(
        `${at} に未対応の 'policy' が設定されています。'policy' を削除し、'mode' に suggest または auto を指定してください。`
      );
    }
    const extra = unknownKeys(value, TRIGGER_KEYS).filter((key) => key !== 'policy');
    if (extra.length > 0) {
      issues.push(`${at} に未対応のキーがあります（${extra.join(', ')}）。使用できるキーは ${TRIGGER_KEYS.join(', ')} です。`);
    }

    const { on, action, mode } = value;
    let valid = true;
    if (typeof on !== 'string') {
      issues.push(`${at}.on は必須です。フック名を指定してください。`);
      valid = false;
    } else {
      const problem = lifecycleHookProblem(on);
      if (problem) {
        issues.push(`${at}.on: ${problem}`);
        valid = false;
      }
    }
    if (typeof action !== 'string') {
      issues.push(`${at}.action は必須です。アクション ID を指定してください。`);
      valid = false;
    } else if (!actionIds.has(action)) {
      issues.push(`${at}.action の '${action}' は lifecycle.actions に定義されていません。`);
      valid = false;
    }
    if (typeof mode !== 'string' || !(LIFECYCLE_MODES as readonly string[]).includes(mode)) {
      issues.push(
        mode === undefined
          ? `${at}.mode は必須です。suggest または auto を指定してください。`
          : `${at}.mode の '${String(mode)}' は未対応です。suggest または auto を指定してください。`
      );
      valid = false;
    }
    if (!valid) {
      return;
    }

    const pair = `${on}\u0000${action}`;
    if (seenPairs.has(pair)) {
      issues.push(`${at} は既存のトリガーと重複しています。'${on}' のアクション '${action}' はすでに設定されています。`);
      return;
    }
    seenPairs.add(pair);
    triggers.push({ on: on as string, action: action as string, mode: mode as LifecycleMode });
  });
  return triggers;
}
