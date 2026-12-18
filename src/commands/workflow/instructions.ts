/**
 * Instructions Command
 *
 * Generates enriched instructions for creating artifacts or applying tasks.
 * Includes both artifact instructions and apply instructions.
 */

import type { Ora } from 'ora';
import path from 'path';
import * as fs from 'fs';
import {
  loadChangeContext,
  generateInstructions,
  loadSchemaFromDir,
  resolveArtifactOutputs,
  type ArtifactInstructions,
} from '../../core/artifact-graph/index.js';
import { isSpecsArtifactPath } from '../../core/artifact-graph/outputs.js';
import { findUnreadDeltaFiles } from '../../utils/spec-discovery.js';
import {
  getChangeDir,
  resolveCurrentPlanningHomeSync,
  type PlanningHome,
} from '../../core/planning-home.js';
import {
  resolveRootForCommand,
  withStoreFlag,
  toPlanningHome,
  toRootOutput,
  type ResolvedOpenSpecRoot,
} from '../../core/root-selection.js';
import {
  assembleReferenceIndex,
  escapeEnvelopeAttribute,
  escapeEnvelopeTags,
  renderReferencedStoresBlock,
  renderReferencedStoresSection,
  sanitizeInline,
  type ReferenceIndexEntry,
} from '../../core/references.js';
import { readRegistrySnapshot } from '../../core/store/registry.js';
import { loadOperationLifecycle, type OperationLifecycleFields } from '../../core/lifecycle.js';
import {
  loadOperationInputs,
  readProjectConfig,
  type ProjectConfig,
} from '../../core/project-config.js';
import {
  choosePresetForNewChange,
  printJson,
  statusFromError,
  validateChangeExists,
  validateSchemaExists,
  type TaskItem,
  type ApplyInstructions,
  type ArchiveInstructions,
  type CreateInstructions,
} from './shared.js';
import { parseLocatedTaskLines, type ParsedTask } from '../../utils/task-progress.js';
import { loadChangePreset, METADATA_FILENAME } from '../../utils/change-metadata.js';
import type { Preset } from '../../core/presets/preset.js';
import { combineSettings } from '../../core/presets/settings.js';

// -----------------------------------------------------------------------------
// 型
// -----------------------------------------------------------------------------

export interface InstructionsOptions {
  change?: string;
  schema?: string;
  preset?: string;
  store?: string;
  storePath?: string;
  json?: boolean;
}

export interface ApplyInstructionsOptions {
  change?: string;
  schema?: string;
  store?: string;
  storePath?: string;
  json?: boolean;
}

export type ArchiveInstructionsOptions = ApplyInstructionsOptions;

// -----------------------------------------------------------------------------
// Artifact Instructions Command
// -----------------------------------------------------------------------------

/**
 * Reads the resolved root's config once, assembles the referenced-store
 * index when references are declared, and resolves the config path for
 * fix text. Shared by both instruction surfaces.
 */
async function loadRootConfigContext(root: ResolvedOpenSpecRoot): Promise<{
  projectConfig: ProjectConfig | null;
  references: ReferenceIndexEntry[] | undefined;
}> {
  // readProjectConfig never throws: missing/unparseable configs are null.
  const projectConfig = readProjectConfig(root.path);

  // One registry read serves every relationship consumer in this
  // output so it never carries a torn snapshot.
  const snapshot = await readRegistrySnapshot();
  const registryEntries = snapshot.entries;

  const declared = projectConfig?.references ?? [];
  const index =
    declared.length > 0
      ? await assembleReferenceIndex({ references: declared, resolvedRoot: root, registryEntries })
      : [];

  // Omitted, not empty: an index emptied by self-reference omission must
  // look identical to an undeclared one in JSON.
  return {
    projectConfig,
    references: index.length > 0 ? index : undefined,
  };
}

export async function instructionsCommand(
  artifactId: string | undefined,
  options: InstructionsOptions
): Promise<void> {
  // Resolve (and banner) before the spinner starts so stderr stays readable.
  const root = await resolveRootForCommand(options, { json: options.json });
  if (!root) {
    return;
  }

  let spinner: Ora | undefined;
  if (!options.json) {
    const { default: ora } = await import('ora');
    spinner = ora('指示を生成中...').start();
  }

  try {
    const planningHome = toPlanningHome(root);
    const projectRoot = root.path;
    const changeName = await validateChangeExists(
      options.change,
      projectRoot,
      root.changesDir,
      { newChangeHint: withStoreFlag(root, 'openspec new change <name>') }
    );

    // Validate schema if explicitly provided
    if (options.schema) {
      validateSchemaExists(options.schema, projectRoot);
    }

    const { projectConfig, references } = await loadRootConfigContext(root);

    // loadChangeContext will auto-detect schema from metadata if not provided
    const context = loadChangeContext(projectRoot, changeName, options.schema, {
      changeDir: getChangeDir(planningHome, changeName),
      planningHome,
      projectConfig,
  });

    if (!artifactId) {
      spinner?.stop();
      const validIds = context.graph.getAllArtifacts().map((a) => a.id);
      throw new Error(
        `必須引数 <artifact> が指定されていません。有効なアーティファクト:\n  ${validIds.join('\n  ')}`
      );
    }

    const artifact = context.graph.getArtifact(artifactId);

    if (!artifact) {
      spinner?.stop();
      const validIds = context.graph.getAllArtifacts().map((a) => a.id);
      throw new Error(
        `スキーマ '${context.schemaName}' にアーティファクト '${artifactId}' が見つかりません。有効なアーティファクト:\n  ${validIds.join('\n  ')}`
      );
    }

    const instructions = generateInstructions(context, artifactId, projectRoot, {
      projectConfig,
      references,
  });
    const isBlocked = instructions.dependencies.some((d) => !d.done);

    spinner?.stop();

    if (options.json) {
      console.log(JSON.stringify({ ...instructions, root: toRootOutput(root) }, null, 2));
      return;
    }

    printInstructionsText(instructions, isBlocked);
  } catch (error) {
    spinner?.stop();
    throw error;
  }
}

export function printInstructionsText(instructions: ArtifactInstructions, isBlocked: boolean): void {
  const {
    artifactId,
    changeName,
    schemaName,
    changeDir,
    resolvedOutputPath,
    description,
    instruction,
    context,
    rules,
    template,
    dependencies,
    unlocks,
  } = instructions;

  // Opening tag. The change name is a directory name read from disk, and the
  // read path rejects only separators and NUL - a quote in it would otherwise
  // close the attribute and forge siblings on this tag.
  console.log(
    `<artifact id="${escapeEnvelopeAttribute(artifactId)}"` +
      ` change="${escapeEnvelopeAttribute(changeName)}"` +
      ` schema="${escapeEnvelopeAttribute(schemaName)}">`
  );
  console.log();
  printPresetLine(instructions);

  if (instructions.warnings) {
    for (const warning of instructions.warnings) {
      console.log('<warning>');
      console.log(escapeEnvelopeTags(warning));
      console.log('</warning>');
      console.log();
    }
  }

  // skip_specs でスキップしたアーティファクトには作成指示を出さない。
  // task/template を出すと、エージェントが spec ファイルを作成し、
  // 検証時にマーカーとの競合として拒否されるため。
  if (instructions.skipped) {
    console.log('<warning>');
    console.log(instructions.warning ?? 'このアーティファクトはスキップされます（.openspec.yaml で skip_specs が設定されています）。');
    console.log('</warning>');
    console.log();
    console.log('</artifact>');
    return;
  }

  // ブロック中のアーティファクトに対する警告
  if (isBlocked) {
    const missing = dependencies.filter((d) => !d.done).map((d) => d.id);
    console.log('<warning>');
    console.log('前提となるアーティファクトがまだ完成していません。先にそちらを完成させるか、注意して作業を進めてください。');
    console.log(`不足: ${missing.join(', ')}`);
    console.log('</warning>');
    console.log();
  }

  // タスク指示
  console.log('<task>');
  console.log(
    `変更 "${escapeEnvelopeTags(changeName)}" の ${escapeEnvelopeTags(artifactId)} アーティファクトを作成してください。`
  );
  console.log(escapeEnvelopeTags(description));
  console.log('</task>');
  console.log();

  // プロジェクトコンテキスト（AI 向け制約。出力には含めない）
  if (context) {
    console.log('<project_context>');
    console.log('<!-- これは背景情報です。出力には含めないでください。 -->');
    console.log(escapeEnvelopeTags(context));
    console.log('</project_context>');
    console.log();
  }

  // 参照ストアの索引（読み取り専用の上流コンテキスト）
  if (instructions.references && instructions.references.length > 0) {
    console.log(renderReferencedStoresBlock(instructions.references));
    console.log();
  }

  // ルール（AI 向け制約。出力には含めない）
  if (rules && rules.length > 0) {
    console.log('<rules>');
    console.log('<!-- 次の制約に従ってください。制約自体は出力に含めないでください。 -->');
    for (const rule of rules) {
      // Flattened so a newline cannot forge a sibling bullet, but never
      // truncated: these are instructions an agent has to follow in full.
      console.log(`- ${escapeEnvelopeTags(sanitizeInline(rule, Infinity))}`);
    }
    console.log('</rules>');
    console.log();
  }

  // 依存関係（コンテキストとして読むファイル）
  if (dependencies.length > 0) {
    console.log('<dependencies>');
    console.log('このアーティファクトを作成する前に、以下のファイルの現在の内容を読んでください（以前に確認済みでも、編集されている可能性があるためディスクから再読み込みしてください）:');
    console.log();
    for (const dep of dependencies) {
      // skip_specs で満たした依存関係には、設計上ファイルがない。
      // 読むよう指示したり「完了」と呼んだりすると、存在してはならない
      // spec ファイルをエージェントが探してしまう。
      if (dep.skipped) {
        console.log(`<dependency id="${dep.id}" status="skipped">`);
        console.log(`  <description>スキップ: 変更で skip_specs が宣言されているため、このアーティファクトには読み取るファイルがありません。</description>`);
        console.log('</dependency>');
        continue;
      }
      const status = dep.done ? 'done' : 'missing';
      const fullPath = path.join(changeDir, dep.path);
      console.log(`<dependency id="${dep.id}" status="${status}">`);
      console.log(`  <path>${fullPath}</path>`);
      console.log(`  <description>${escapeEnvelopeTags(dep.description)}</description>`);
      console.log('</dependency>');
    }
    console.log('</dependencies>');
    console.log();
  }

  // 出力先
  console.log('<output>');
  console.log(`書き込み先: ${resolvedOutputPath}`);
  console.log('</output>');
  console.log();

  // 指示（ガイダンス）
  if (instruction) {
    console.log('<instruction>');
    console.log(escapeEnvelopeTags(instruction.trim()));
    console.log('</instruction>');
    console.log();
  }

  // テンプレート
  console.log('<template>');
  console.log('<!-- 出力ファイルの構成として使い、各セクションを埋めてください。 -->');
  // Copied verbatim into the artifact file, so its `<!-- ... -->` comments and
  // `<placeholder>` markers must survive - only the envelope's own closing
  // tags are neutralized.
  console.log(escapeEnvelopeTags(template.trim()));
  console.log('</template>');
  console.log();

  // 成功基準のプレースホルダー
  console.log('<success_criteria>');
  console.log('<!-- スキーマ検証ルールで定義予定 -->');
  console.log('</success_criteria>');
  console.log();

  // 完了後に利用可能になるアーティファクト
  if (unlocks.length > 0) {
    console.log('<unlocks>');
    console.log(`このアーティファクトを完了すると有効になります: ${unlocks.join(', ')}`);
    console.log('</unlocks>');
    console.log();
  }

  // 終了タグ
  console.log('</artifact>');
}

// -----------------------------------------------------------------------------
// Apply Instructions Command
// -----------------------------------------------------------------------------

interface LocatedTask extends ParsedTask {
  sourcePath: string;
  line: number;
}

/** Adds one-based source locations to parsed tasks without changing task parsing. */
function parseLocatedTasks(content: string, sourcePath: string): LocatedTask[] {
  return parseLocatedTaskLines(content).map((task) => ({ ...task, sourcePath }));
}

/**
 * Turns parsed task lines into the listed task items.
 *
 * A checkbox with no text after it is left out of the list: this is work for an
 * agent to act on and tick off, and a bare `- [ ]` gives it nothing to match.
 * It still counts toward progress, which is taken from every parsed line, so
 * this list can be shorter than the totals beside it but never disagrees with
 * `openspec list` or archive about how much work is left. An empty list is also
 * what puts apply in its "nothing to work on" state, so a file of nothing but
 * text-less checkboxes asks to be rewritten instead of being called done.
 */
function toTaskItems(parsed: LocatedTask[]): TaskItem[] {
  const tasks: TaskItem[] = [];

  for (const task of parsed) {
    if (task.description.length === 0) continue;
    tasks.push({
      id: `${tasks.length + 1}`,
      description: task.description,
      done: task.done,
      sourcePath: task.sourcePath,
      line: task.line,
    });
  }

  return tasks;
}

/**
 * アーティファクトの作成手順を確認するコマンドを案内する。
 * core に含まれない openspec-continue-change スキルの代わりに、
 * すべてのプロファイルで利用できる CLI コマンドを使う。
 */
function describeArtifactRemedy(
  changeName: string,
  artifactId?: string,
  options: { many?: boolean } = {}
): string {
  const target = artifactId ?? '<artifact>';
  const targetLabel = options.many ? 'この変更に必要なアーティファクトを順に' : '不足しているアーティファクトを';
  return (
    `\`openspec instructions ${target} --change ${changeName}\` で作成手順を確認し、${targetLabel}作成してください。` +
    `進捗は \`openspec status --change ${changeName}\` で確認できます。`
  );
}

/**
 * 生成先パスからアーティファクト ID を探し、作成方法の案内に使う。
 */
function findArtifactIdFor(
  schema: { artifacts: { id: string; generates: string }[] },
  generates: string
): string | undefined {
  return schema.artifacts.find((artifact) => artifact.generates === generates)?.id;
}

/**
 * apply の実行前に不足しているアーティファクトを作成順に返す。
 * apply.requires の直接の依存先だけでなく、その先もたどる (#834, #869)。
 * apply をブロックする条件は変更せず、status と同じ集合・順序で案内する。
 */
function collectMissingPrerequisites(input: {
  requiredArtifactIds: string[];
  schema: { artifacts: { id: string; requires: string[] }[] };
  buildOrder: string[];
  completed: Set<string>;
}): string[] {
  const { requiredArtifactIds, schema, buildOrder, completed } = input;
  const byId = new Map(schema.artifacts.map((artifact) => [artifact.id, artifact]));
  const missing = new Set<string>();
  const queue = [...requiredArtifactIds];
  const seen = new Set<string>(queue);

  while (queue.length > 0) {
    const id = queue.shift() as string;
    const artifact = byId.get(id);
    if (!artifact) continue;
    if (!completed.has(id)) missing.add(id);
    for (const dependency of artifact.requires) {
      if (seen.has(dependency)) continue;
      seen.add(dependency);
      queue.push(dependency);
    }
  }

  const order = new Map(buildOrder.map((id, index) => [id, index]));
  return [...missing].sort(
    (a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0)
  );
}

/**
 * apply の指示とともに返す警告。
 * apply.requires を満たしていても仕様差分がない状態は validate で拒否されるため、
 * 実行をブロックする条件は変えず、不足を警告する。
 * apply がブロック中なら不足は次の作業として案内し、警告にはしない。
 * 仕様を生成しないスキーマでは作成時に skip_specs が付くため対象外。
 * マージ対象外の差分ファイルも仕様の glob に一致するため、該当する各ファイルを警告する。
 */
async function collectApplyWarnings(input: {
  state: ApplyInstructions['state'];
  schema: { artifacts: { id: string; generates: string }[] };
  changeDir: string;
  changeName: string;
  skippedArtifacts?: Set<string>;
}): Promise<string[]> {
  const { state, schema, changeDir, changeName, skippedArtifacts } = input;
  if (state === 'blocked') return [];

  const specArtifacts = schema.artifacts.filter((artifact) =>
    isSpecsArtifactPath(artifact.generates)
  );
  if (specArtifacts.length === 0) return [];
  if (specArtifacts.some((artifact) => skippedArtifacts?.has(artifact.id))) return [];
  const warnings = (await findUnreadDeltaFiles(path.join(changeDir, 'specs'))).map(
    (file) =>
      `specs/${file.path} は機能の spec.md ではないため、\`openspec validate ${changeName}\` で拒否され、アーカイブ時にもマージされません。` +
      `要件を specs/${file.expected} に移動してください。`
  );
  const hasDeltas = specArtifacts.some(
    (artifact) => resolveArtifactOutputs(changeDir, artifact.generates).length > 0
  );
  if (hasDeltas) return warnings;

  const metadataPath = path.join(changeDir, METADATA_FILENAME);
  // スキーマが実際に宣言する ID を使う。specs と決め打ちすると、contracts などの
  // 別名を使うスキーマでは案内が失敗する。複数ある場合は推測せずプレースホルダーにする。
  const specTarget = specArtifacts.length === 1 ? specArtifacts[0].id : '<artifact-id>';
  return [
    ...warnings,
    `この変更には仕様差分がなく、\`skip_specs: true\` も宣言されていないため、\`openspec validate ${changeName}\` は失敗します。` +
      `実装前に仕様差分を作成してください（\`openspec instructions ${specTarget} --change ${changeName}\`）。` +
      `仕様で定めた振る舞いが変わらない場合は、${metadataPath} に \`skip_specs: true\` を追加してください。`,
  ];
}

export interface GenerateApplyInstructionsOptions {
  planningHome?: PlanningHome;
  references?: ReferenceIndexEntry[];
  projectConfig?: ProjectConfig | null;
}

/**
 * Generates apply instructions for implementing tasks from a change.
 * Schema-aware: reads apply phase configuration from schema to determine
 * required artifacts, tracking file, and instruction.
 */
export async function generateApplyInstructions(
  projectRoot: string,
  changeName: string,
  schemaName?: string,
  options: GenerateApplyInstructionsOptions = {}
): Promise<ApplyInstructions> {
  const planningHome =
    options.planningHome ?? resolveCurrentPlanningHomeSync({ startPath: projectRoot });
  const references = options.references;
  // loadChangeContext will auto-detect schema from metadata if not provided
  const context = loadChangeContext(projectRoot, changeName, schemaName, {
    changeDir: getChangeDir(planningHome, changeName),
    planningHome,
    projectConfig: options.projectConfig,
  });
  const changeDir = context.changeDir;

  // Get the full schema to access the apply phase configuration
  const schema = loadSchemaFromDir(context.schemaDir);
  const applyConfig = schema.apply;

  // Determine required artifacts and tracking file from schema
  // Fallback: if no apply block, require all artifacts
  const requiredArtifactIds = applyConfig?.requires ?? schema.artifacts.map((a) => a.id);
  const tracksFile = applyConfig?.tracks ?? null;
  const schemaInstruction = applyConfig?.instruction ?? null;
  const operationInputs = loadOperationInputs(
    combineSettings(context.preset, options.projectConfig ?? null),
    'apply'
  );

  // Check which required artifacts are missing. Artifacts the change skips
  // via skip_specs count as present - their files must not exist, and
  // status already reports them complete, so apply cannot block on them.
  const missingArtifacts: string[] = [];
  for (const artifactId of requiredArtifactIds) {
    if (context.skippedArtifacts?.has(artifactId)) {
      continue;
    }
    const artifact = schema.artifacts.find((a) => a.id === artifactId);
    if (artifact && resolveArtifactOutputs(changeDir, artifact.generates).length === 0) {
      missingArtifacts.push(artifactId);
    }
  }

  // apply の直接の必須条件に加え、その依存先の不足も収集する。
  const missingPrerequisites = collectMissingPrerequisites({
    requiredArtifactIds: [...requiredArtifactIds],
    schema,
    buildOrder: context.graph.getBuildOrder(),
    completed: context.completed,
  });

  // Build context files from all existing artifacts in schema
  const contextFiles: Record<string, string[]> = {};
  for (const artifact of schema.artifacts) {
    const outputs = resolveArtifactOutputs(changeDir, artifact.generates);
    if (outputs.length > 0) {
      contextFiles[artifact.id] = outputs;
    }
  }

  // Parse every concrete file matched by apply.tracks. A tracking path may be
  // a glob owned by an artifact with any ID, so treating it as one literal
  // path loses task evidence for valid custom schemas.
  let parsedTasks: LocatedTask[] = [];
  const unavailableTrackingFiles: Array<{ path: string; reason: string }> = [];
  let tracksFileExists = false;
  if (tracksFile) {
    const tracksPaths = resolveArtifactOutputs(changeDir, tracksFile);
    tracksFileExists = tracksPaths.length > 0;
    for (const tracksPath of tracksPaths) {
      try {
        const tasksContent = await fs.promises.readFile(tracksPath, 'utf-8');
        parsedTasks.push(...parseLocatedTasks(tasksContent, tracksPath));
      } catch (error) {
        const code = (error as NodeJS.ErrnoException)?.code;
        const message = error instanceof Error ? error.message : String(error);
        unavailableTrackingFiles.push({
          path: tracksPath,
          reason: code && !message.includes(code) ? `${code}: ${message}` : message,
        });
      }
    }
  }
  const tasks = toTaskItems(parsedTasks);

  // Calculate progress over every checkbox in the file, listed or not, so these
  // numbers match `openspec list` and archive's incomplete-task check.
  const total = parsedTasks.length;
  const complete = parsedTasks.filter((task) => task.done).length;
  const remaining = total - complete;

  // Determine state and instruction
  let state: ApplyInstructions['state'];
  let instruction: string;

  if (missingArtifacts.length > 0) {
    state = 'blocked';
    const chain =
      missingPrerequisites.length > missingArtifacts.length
        ? `\n未作成（作成順）: ${missingPrerequisites.join(', ')}。` +
          `条件付きのものはスキーマで確認できます。`
        : '';
    instruction =
      `この変更はまだ適用できません。不足アーティファクト: ${missingArtifacts.join(', ')}。${chain}` +
      `\n${describeArtifactRemedy(
        changeName,
        // 不足が1つの場合だけ ID を指定する。複数ある場合の先頭は条件付きかもしれない。
        missingPrerequisites.length === 1 ? missingPrerequisites[0] : undefined,
        { many: missingPrerequisites.length > 1 }
      )}`;
  } else if (tracksFile && !tracksFileExists) {
    // Tracking file configured but doesn't exist yet
    const tracksFilename = path.basename(tracksFile);
    state = 'blocked';
    instruction =
      `${tracksFilename} ファイルが見つからないため、作成が必要です。` +
      `\n${describeArtifactRemedy(changeName, findArtifactIdFor(schema, tracksFile))}`;
  } else if (tracksFile && unavailableTrackingFiles.length > 0 && tasks.length === 0) {
    state = 'blocked';
    instruction = '読み取れるタスクの説明がありません。';
  } else if (tracksFile && tracksFileExists && tasks.length === 0) {
    // Tracking file exists but lists nothing an agent can work on: either no
    // checkboxes at all, or only checkboxes with no text after them.
    const tracksFilename = path.basename(tracksFile);
    state = 'blocked';
    instruction =
      `${tracksFilename} は存在しますが、着手できるタスクがありません。` +
      `\n${tracksFilename} にタスクを追加するか、ファイルを再生成してください。\n${describeArtifactRemedy(changeName, findArtifactIdFor(schema, tracksFile))}`;
  } else if (
    tracksFile &&
    unavailableTrackingFiles.length === 0 &&
    remaining === 0 &&
    total > 0
  ) {
    state = 'all_done';
    instruction = '追跡対象のタスクがすべて完了しました。\nアーカイブ前に必要なレビューや検証を行ってください。';
  } else if (!tracksFile) {
    // No tracking file configured in schema - ready to apply
    state = 'ready';
    instruction = schemaInstruction?.trim() ?? '必要なアーティファクトがすべて完了しました。実装に進んでください。';
  } else {
    state = 'ready';
    instruction = schemaInstruction?.trim() ?? 'コンテキストファイルを読み、未完了のタスクを進めてください。タスクを終えるたびに完了のチェックを付けてください。\n作業を妨げる問題や不明点があれば、いったん作業を止めて確認してください。';
  }

  if (unavailableTrackingFiles.length > 0) {
    const unavailableDetails = unavailableTrackingFiles
      .map((file) => `- ${file.path}: ${file.reason}`)
      .join('\n');
    instruction += `\n進捗を確認するための情報を取得できなかったため、タスクの完了は未検証です:\n${unavailableDetails}`;
  }

  const warnings = [
    ...(context.warnings ?? []),
    ...(await collectApplyWarnings({
      state,
      schema,
      changeDir,
      changeName,
      skippedArtifacts: context.skippedArtifacts,
    })),
  ];

  return {
    changeName,
    changeDir,
    schemaName: context.schemaName,
    ...(context.preset ? { preset: context.preset.name } : {}),
    contextFiles,
    progress: { total, complete, remaining },
    tasks,
    taskTrackingConfigured: tracksFile !== null,
    ...(unavailableTrackingFiles.length > 0 ? { unavailableTrackingFiles } : {}),
    state,
    missingArtifacts: missingArtifacts.length > 0 ? missingArtifacts : undefined,
    ...(missingPrerequisites.length > 0 ? { missingPrerequisites } : {}),
    ...(warnings.length > 0 ? { warnings } : {}),
    instruction,
    ...(references !== undefined ? { references } : {}),
    ...operationInputs,
  };
}

export async function applyInstructionsCommand(options: ApplyInstructionsOptions): Promise<void> {
  // Resolve (and banner) before the spinner starts so stderr stays readable.
  const root = await resolveRootForCommand(options, { json: options.json });
  if (!root) {
    return;
  }

  let spinner: Ora | undefined;
  if (!options.json) {
    const { default: ora } = await import('ora');
    spinner = ora('適用指示を生成中...').start();
  }

  try {
    const planningHome = toPlanningHome(root);
    const projectRoot = root.path;
    const changeName = await validateChangeExists(
      options.change,
      projectRoot,
      root.changesDir,
      { newChangeHint: withStoreFlag(root, 'openspec new change <name>') }
    );

    // Validate schema if explicitly provided
    if (options.schema) {
      validateSchemaExists(options.schema, projectRoot);
    }

    // One parsed config snapshot supplies schema fallback, references, context,
    // and operation guidance for this command.
    const { projectConfig, references } = await loadRootConfigContext(root);
    const preset = loadChangePreset(getChangeDir(planningHome, changeName), projectRoot);
    const instructions: ApplyInstructions = {
      ...(await generateApplyInstructions(projectRoot, changeName, options.schema, {
        planningHome,
        references,
        projectConfig,
      })),
      ...loadOperationLifecycle(root, 'apply', process.cwd(), preset),
    };

    spinner?.stop();

    if (options.json) {
      console.log(JSON.stringify({ ...instructions, root: toRootOutput(root) }, null, 2));
      return;
    }

    printApplyInstructionsText(instructions);
  } catch (error) {
    spinner?.stop();
    throw error;
  }
}

export function printApplyInstructionsText(instructions: ApplyInstructions): void {
  const { changeName, schemaName, contextFiles, progress, tasks, state, missingArtifacts, warnings, instruction } = instructions;

  console.log(`## 適用: ${changeName}`);
  console.log(`スキーマ: ${schemaName}`);
  if (instructions.preset) {
    console.log(`プリセット: ${instructions.preset}`);
  }
  console.log();

  if (instructions.references && instructions.references.length > 0) {
    console.log(renderReferencedStoresSection(instructions.references));
    console.log();
  }

  // Warning for blocked state
  if (state === 'blocked' && missingArtifacts) {
    console.log('### ⚠️ ブロック中');
    console.log();
    console.log(`不足アーティファクト: ${missingArtifacts.join(', ')}`);
    if (
      instructions.missingPrerequisites &&
      instructions.missingPrerequisites.length > missingArtifacts.length
    ) {
      console.log(
        `未作成（作成順）: ${instructions.missingPrerequisites.join(', ')}`
      );
    }
    console.log();
  }

  if (warnings && warnings.length > 0) {
    console.log('### ⚠️ 警告');
    console.log();
    for (const warning of warnings) {
      console.log(`- ${warning}`);
    }
    console.log();
  }

  // Context files (dynamically from schema)
  const contextFileEntries = Object.entries(contextFiles);
  if (contextFileEntries.length > 0) {
    console.log('### コンテキストファイル');
    for (const [artifactId, filePaths] of contextFileEntries) {
      for (const filePath of filePaths) {
        console.log(`- ${artifactId}: ${filePath}`);
      }
    }
    console.log();
  }

  // Progress (only show if we have tracking)
  if (progress.total > 0 || tasks.length > 0) {
    console.log('### 進捗');
    if (state === 'all_done') {
      console.log(`${progress.complete}/${progress.total} 完了 ✓`);
    } else {
      console.log(`${progress.complete}/${progress.total} 完了`);
    }
    console.log();
  }

  // Tasks
  if (tasks.length > 0) {
    console.log('### タスク');
    for (const task of tasks) {
      const checkbox = task.done ? '[x]' : '[ ]';
      console.log(`- ${checkbox} ${task.description}`);
    }
    console.log();
  }

  // Instruction
  console.log('### 指示');
  console.log(instruction);
  console.log();

  printOperationInputsText(instructions);
  printLifecycleText(instructions);
}

/** Names the preset in use, on a line of its own. */
function printPresetLine({ preset }: { preset?: string }): void {
  if (preset) {
    console.log(`プリセット: ${preset}`);
    console.log();
  }
}

export function generateArchiveInstructions(
  changeName: string,
  projectConfig: ProjectConfig | null,
  preset?: Preset
): ArchiveInstructions {
  return {
    changeName,
    ...(preset ? { preset: preset.name } : {}),
    ...loadOperationInputs(combineSettings(preset, projectConfig), 'archive'),
  };
}

export async function archiveInstructionsCommand(
  options: ArchiveInstructionsOptions
): Promise<void> {
  const root = await resolveRootForCommand(options, { json: options.json });
  if (!root) {
    return;
  }

  let spinner: Ora | undefined;
  if (!options.json) {
    const { default: ora } = await import('ora');
    spinner = ora('アーカイブ入力を読み込んでいます...').start();
  }

  try {
    const changeName = await validateChangeExists(
      options.change,
      root.path,
      root.changesDir,
      { newChangeHint: withStoreFlag(root, 'openspec new change <name>') }
    );
    const preset = loadChangePreset(path.join(root.changesDir, changeName), root.path);
    const projectConfig = readProjectConfig(root.path);
    const instructions: ArchiveInstructions = {
      ...generateArchiveInstructions(changeName, projectConfig, preset),
      ...loadOperationLifecycle(root, 'archive', process.cwd(), preset),
    };

    spinner?.stop();

    if (options.json) {
      console.log(JSON.stringify({ ...instructions, root: toRootOutput(root) }, null, 2));
      return;
    }

    printArchiveInstructionsText(instructions);
  } catch (error) {
    spinner?.stop();
    throw error;
  }
}

export function printArchiveInstructionsText(instructions: ArchiveInstructions): void {
  console.log(`## アーカイブ入力: ${instructions.changeName}`);
  console.log();
  printPresetLine(instructions);
  printOperationInputsText(instructions);
  printLifecycleText(instructions);
}

/**
 * `openspec instructions create` は変更作成時の入力を返す。
 * 変更を指定せず、解決したルートのコンテキストと作成時アクションを使う。
 */
export async function createInstructionsCommand(
  options: Omit<InstructionsOptions, 'change'>
): Promise<void> {
  // 作成ワークフローでプロジェクトを確認できるよう、`openspec context` と同じく
  // 暗黙のルートを解決せず、ルートが見つからないことを報告する。
  const root = await resolveRootForCommand(options, {
    json: options.json,
    failurePayload: { root: null },
    allowImplicitRoot: false,
  });
  if (!root) {
    return;
  }

  let preset: Preset | undefined;
  try {
    preset = choosePresetForNewChange(options, root.path);
    if (options.schema) {
      validateSchemaExists(options.schema, root.path);
    }
  } catch (error) {
    if (!options.json) {
      throw error;
    }
    // `root` shows that the project is set up, so this isn't the project check failing.
    printJson({ root: toRootOutput(root), status: [statusFromError(error)] });
    process.exitCode = 1;
    return;
  }

  // 作成では操作ガイダンスを使わず、プロジェクトのコンテキストだけを共有する。
  const context = combineSettings(preset, readProjectConfig(root.path))?.context;
  const instructions: CreateInstructions = {
    ...(preset ? { preset: preset.name } : {}),
    ...(context !== undefined && context.trim().length > 0 ? { context } : {}),
    ...loadOperationLifecycle(root, 'create', process.cwd(), preset),
  };

  if (options.json) {
    console.log(JSON.stringify({ ...instructions, root: toRootOutput(root) }, null, 2));
    return;
  }

  console.log('## 変更作成の入力');
  console.log();
  printPresetLine(instructions);
  printOperationInputsText(instructions);
  printLifecycleText(instructions);
}

function printLifecycleText(fields: OperationLifecycleFields): void {
  if (fields.lifecycleError) {
    console.log('### ライフサイクル設定エラー');
    for (const issue of fields.lifecycleError.issues) {
      console.log(`- ${issue}`);
    }
    console.log(`修正方法: ${fields.lifecycleError.fix}`);
    console.log();
    return;
  }
  if (!fields.lifecycle) {
    return;
  }
  console.log('### ライフサイクルアクション');
  for (const checkpoint of ['before', 'completed'] as const) {
    for (const action of fields.lifecycle[checkpoint] ?? []) {
      console.log(`- ${checkpoint}: ${action.id} (${action.mode}): ${sanitizeInline(action.title, Infinity)}`);
      if (action.description) {
        console.log(`  ${sanitizeInline(action.description, Infinity)}`);
      }
      for (const line of action.instructions.split('\n')) {
        console.log(`  | ${line}`);
      }
    }
  }
  console.log();
  console.log(fields.lifecycle.handling);
  console.log();
}

function printOperationInputsText(inputs: {
  context?: string;
  operationGuidance?: string[];
}): void {
  if (inputs.context) {
    console.log('### プロジェクトコンテキスト（必須の指示入力）');
    // Printed verbatim on purpose. Escaping a leading `#` would also fire inside
    // fenced code (`# install deps`), so heading forgery is not guarded here.
    console.log(inputs.context);
    console.log();
  }

  if (inputs.operationGuidance && inputs.operationGuidance.length > 0) {
    console.log('### 操作ガイダンス（参考）');
    for (const guidance of inputs.operationGuidance) {
      console.log(`- ${sanitizeInline(guidance, Infinity)}`);
    }
    console.log();
  }

  if (!inputs.context && !inputs.operationGuidance) {
    console.log('プロジェクトコンテキストまたは操作ガイダンスは設定されていません。');
  }
}
