import { existsSync, readFileSync, statSync } from 'fs';
import path from 'path';
import { isMap, isScalar, isSeq, parseDocument, YAMLError, type Document, type ErrorCode, type Pair } from 'yaml';
import { z } from 'zod';

import { getStoreMetadataPath } from './store/foundation.js';

export const OPERATION_IDS = ['apply', 'archive'] as const;
export type OperationId = (typeof OPERATION_IDS)[number];

export interface OperationConfig {
  guidance?: string[];
}

export type OperationsConfig = Partial<Record<OperationId, OperationConfig>>;

const OperationConfigSchema = z.object({
  guidance: z.array(z.string()).optional(),
});

/**
 * Zod schema for project configuration.
 *
 * Purpose:
 * 1. Documentation - clearly defines the config file structure
 * 2. Type safety - TypeScript infers ProjectConfig type from schema
 * 3. Runtime validation - uses safeParse() for resilient field-by-field validation
 *
 * Why Zod over manual validation:
 * - Helps understand OpenSpec's data interfaces at a glance
 * - Single source of truth for type and validation
 * - Consistent with other OpenSpec schemas
 */
export const ProjectConfigSchema = z.object({
  // Required: which schema to use (e.g., "spec-driven", or project-local schema name)
  schema: z
    .string()
    .min(1)
    .describe('使用するワークフロースキーマ（例: "spec-driven"）'),

  // Optional: project context (injected into all artifact instructions)
  // Max size: 50KB (enforced during parsing)
  context: z
    .string()
    .optional()
    .describe('各アーティファクトの作成指示に含めるプロジェクトコンテキスト'),

  // Optional: per-artifact rules (additive to schema's built-in guidance)
  rules: z
    .record(
      z.string(), // artifact ID
      z.array(z.string()) // list of rules
    )
    .optional()
    .describe('artifact ID をキーとするアーティファクト別ルール'),

  // Optional: per-operation advisory guidance, kept separate from artifact rules.
  operations: z
    .object({
      apply: OperationConfigSchema.optional(),
      archive: OperationConfigSchema.optional(),
    })
    .optional()
    .describe('操作別の補足ガイダンス'),

  // Note: the `references` field (id strings or {id, remote} maps) is
  // deliberately absent here — readProjectConfig parses and normalizes
  // it by hand (see DeclarationEntry below); a schema entry nothing
  // parses would only drift from the real behavior.

  // Optional: the declared default store. Only consulted by root
  // resolution when this openspec/ directory is config-only (no specs/
  // or changes/); a fallback, never an override.
  // `store: <id>` uses the registered (shared) checkout. The map form can
  // ask for a checkout dedicated to this project directory. Root resolution
  // parses this strictly through readStorePointer.
  store: z
    .union([
      z.string(),
      z.object({ id: z.string(), checkout: z.enum(['shared', 'dedicated']).optional() }).strict(),
    ])
    .optional()
    .describe('ローカルに計画用のディレクトリがない場合に OpenSpec ルートとして使うストア。ID または { id, checkout } で指定'),

  // Optional: GitHub Copilot integration preferences. `cloudAgent` is the
  // opt-in for generating the Copilot cloud coding-agent files (a GitHub
  // Actions workflow + agent file); absent means "not yet decided".
  githubCopilot: z
    .object({
      cloudAgent: z.boolean().optional(),
    })
    .optional()
    .describe('GitHub Copilot 連携設定'),

  // 任意: `project` はスキルをこのリポジトリに保持するチームの選択を記録する。
  // 記録後は `openspec update` がマシン単位のスキルへの移行を提案しなくなる。
  skillsScope: z
    .enum(['project', 'global'])
    .optional()
    .describe('このプロジェクトの OpenSpec スキルの保存先'),
});

/** Normalized in-memory shape of a referenced store declaration. */
export interface DeclarationEntry {
  id: string;
  /** Clone source rendered into onboarding fixes. */
  remote?: string;
}

export type ProjectConfig = z.infer<typeof ProjectConfigSchema> & {
  references?: DeclarationEntry[];
};

export interface OperationInputs {
  context?: string;
  operationGuidance?: string[];
}

export function loadOperationInputs(
  projectConfig: ProjectConfig | null,
  operationId: OperationId
): OperationInputs {
  const context =
    projectConfig?.context !== undefined && projectConfig.context.trim().length > 0
      ? projectConfig.context
      : undefined;
  const guidance = projectConfig?.operations?.[operationId]?.guidance;
  const operationGuidance = guidance && guidance.length > 0 ? guidance : undefined;

  return {
    ...(context !== undefined ? { context } : {}),
    ...(operationGuidance !== undefined ? { operationGuidance } : {}),
  };
}

function parseOperations(raw: unknown, warn: Warn): OperationsConfig | undefined {
  if (raw === undefined) {
    return undefined;
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    warn(`設定内の 'operations' フィールドが無効です（オブジェクトでなければなりません）`);
    return undefined;
  }

  const supported = new Set<string>(OPERATION_IDS);
  const operations: OperationsConfig = {};

  for (const [operationId, value] of Object.entries(raw)) {
    if (!supported.has(operationId)) {
      warn(
        `設定内の操作 ID '${operationId}' は不明です。対応する操作 ID: ${OPERATION_IDS.join(', ')}`
      );
      continue;
    }

    const typedOperationId = operationId as OperationId;
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      warn(
        `設定の 'operations.${operationId}' フィールドが不正です（オブジェクトである必要があります）。この操作を無視します`
      );
      continue;
    }

    const operation = value as Record<string, unknown>;
    const unknownFields = Object.keys(operation).filter((field) => field !== 'guidance');
    if (unknownFields.length > 0) {
      warn(
        `'operations.${operationId}' に不明なフィールドがあります: ${unknownFields.join(', ')}。対応フィールド: guidance`
      );
    }

    if (operation.guidance === undefined) {
      continue;
    }

    const guidanceResult = z.array(z.string()).safeParse(operation.guidance);
    if (!guidanceResult.success) {
      warn(
        `操作 '${operationId}' の guidance は文字列配列である必要があります。この操作の guidance を無視します`
      );
      continue;
    }

    const guidance = guidanceResult.data.filter((entry) => entry.length > 0);
    if (guidance.length < guidanceResult.data.length) {
      warn(
        `操作 '${operationId}' の guidance に空文字列が含まれているため、それらを無視します`
      );
    }
    if (guidance.length > 0) {
      operations[typedOperationId] = { guidance };
    }
  }

  return Object.keys(operations).length > 0 ? operations : undefined;
}

/**
 * Parser for `references:` declarations: string entries or
 * {id, remote} maps, normalized to DeclarationEntry[]. Dedup keys on
 * id and keeps the first position; the first entry carrying a remote
 * supplies it (a later duplicate fills a missing remote, never
 * overrides). Invalid entries drop with a warning like other resilient
 * fields; returns undefined when the field is absent or normalizes to
 * empty.
 */
function parseDeclarationList(raw: unknown): DeclarationEntry[] | undefined {
  const fieldName = 'references';
  if (raw === undefined) {
    return undefined;
  }
  if (!Array.isArray(raw)) {
    console.warn(`設定内の '${fieldName}' フィールドが無効です（ストア ID の配列でなければなりません）`);
    return undefined;
  }

  const byId = new Map<string, DeclarationEntry>();
  let droppedEntries = false;
  let droppedRemotes = false;

  for (const entry of raw) {
    let declaration: DeclarationEntry | null = null;
    if (typeof entry === 'string') {
      declaration = { id: entry };
    } else if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
      const candidate = entry as Record<string, unknown>;
      if (typeof candidate.id === 'string') {
        declaration = { id: candidate.id };
        if (typeof candidate.remote === 'string' && candidate.remote.length > 0) {
          declaration.remote = candidate.remote;
        } else if (candidate.remote !== undefined) {
          droppedRemotes = true; // remote dropped, id kept
        }
      }
    }

    if (!declaration) {
      droppedEntries = true;
      continue;
    }

    const existing = byId.get(declaration.id);
    if (!existing) {
      byId.set(declaration.id, declaration);
    } else if (existing.remote === undefined && declaration.remote !== undefined) {
      existing.remote = declaration.remote;
    }
  }

  if (droppedEntries) {
    console.warn(`'${fieldName}' の一部の項目が無効なため無視します`);
  }
  if (droppedRemotes) {
    console.warn(
      `'${fieldName}' の一部の remote が空でない文字列ではないため、ID はクローン元なしで保持します`
    );
  }
  return byId.size > 0 ? [...byId.values()] : undefined;
}

/** 解析済み設定の最上位にある `lifecycle` エントリをファイル内の順に返す。 */
export function topLevelLifecyclePairs(doc: Document): Pair[] {
  if (!isMap(doc.contents)) {
    return [];
  }
  return doc.contents.items.filter((pair) => isScalar(pair.key) && pair.key.value === 'lifecycle');
}

function hasDuplicateMapKey(node: unknown): boolean {
  if (isMap(node)) {
    const seen = new Set<string>();
    for (const pair of node.items) {
      const key = isScalar(pair.key)
        ? `${typeof pair.key.value}:${String(pair.key.value)}`
        : String(pair.key);
      if (seen.has(key) || hasDuplicateMapKey(pair.value)) {
        return true;
      }
      seen.add(key);
    }
  } else if (isSeq(node)) {
    return node.items.some((item) => hasDuplicateMapKey(item));
  }
  return false;
}

/**
 * `yaml.parse` と同様に openspec/config.yaml を解析し、`lifecycle:` ブロックを除外する。
 * ライフサイクル設定内のキーの重複、無効なエイリアス、`lifecycle:` キー自体の
 * 重複は、専用の厳密な読み取り処理（src/core/lifecycle.ts）が報告する。
 * 残りの設定は引き続き利用できる。`lifecycle:` 外のエラーは例外にする。
 */
export function parseConfigYaml(content: string): any {
  const doc = parseDocument(content);
  const syntaxError = doc.errors.find((error) => error.code !== 'DUPLICATE_KEY');
  if (syntaxError) {
    throw syntaxError;
  }
  const lifecyclePairs = topLevelLifecyclePairs(doc);
  if (isMap(doc.contents) && lifecyclePairs.length > 0) {
    doc.contents.items = doc.contents.items.filter((pair) => !lifecyclePairs.includes(pair));
  }
  if (doc.errors.length > 0 && (lifecyclePairs.length === 0 || hasDuplicateMapKey(doc.contents))) {
    throw doc.errors[0];
  }
  return doc.toJS();
}

const YAML_ERROR_DETAILS: Record<ErrorCode, string> = {
  ALIAS_PROPS: 'エイリアスにはアンカーやタグを付けられません',
  BAD_ALIAS: 'エイリアスの名前を確認してください',
  BAD_COLLECTION_TYPE: 'タグとコレクションの型が一致しません',
  BAD_DIRECTIVE: 'YAML ディレクティブの書式を確認してください',
  BAD_DQ_ESCAPE: '二重引用符内のエスケープシーケンスが無効です',
  BAD_INDENT: 'インデントが正しくありません',
  BAD_PROP_ORDER: 'タグやアンカーを記述した位置が正しくありません',
  BAD_SCALAR_START: '値の先頭に使えない文字があります',
  BLOCK_AS_IMPLICIT_KEY: 'ブロックをキーにする場合は ? で明示してください',
  BLOCK_IN_FLOW: '括弧内ではブロック形式を使えません',
  DUPLICATE_KEY: '同じマッピング内に重複したキーがあります',
  IMPOSSIBLE: 'YAML パーサーが処理できない構造です',
  KEY_OVER_1024_CHARS: '暗黙のキーが 1024 文字を超えています',
  MISSING_CHAR: '必要な記号または空白がありません',
  MULTILINE_IMPLICIT_KEY: '複数行のキーは ? で明示してください',
  MULTIPLE_ANCHORS: '1 つの値に複数のアンカーが付いています',
  MULTIPLE_DOCS: '設定ファイルには YAML ドキュメントを 1 つだけ記述してください',
  MULTIPLE_TAGS: '1 つの値に複数のタグが付いています',
  NON_STRING_KEY: 'マッピングのキーは文字列で指定してください',
  RESOURCE_EXHAUSTION: 'YAML の解析がリソース制限を超えました',
  TAB_AS_INDENT: 'インデントにはタブではなくスペースを使ってください',
  TAG_RESOLVE_FAILED: 'YAML タグを解決できませんでした',
  UNEXPECTED_TOKEN: 'この位置では使えない記号または値があります',
};

/** 設定ファイルの YAML 診断に、修正箇所を探すための位置を添える。 */
export function formatConfigYamlError(error: unknown): string {
  const message = error instanceof Error ? error.message.split('\n')[0] : String(error);
  if (error instanceof ReferenceError) {
    const alias = /^Unresolved alias \(the anchor must be set before the alias\): (.+)$/.exec(message);
    if (alias) {
      return `エイリアス *${alias[1]} を解決できません。参照するアンカー &${alias[1]} を先に定義してください`;
    }
    if (message === 'Excessive alias count indicates a resource exhaustion attack') {
      return 'エイリアスの展開数が上限を超えました';
    }
  }
  if (!(error instanceof YAMLError)) {
    return message;
  }

  let detail = YAML_ERROR_DETAILS[error.code];
  const flow = /^Flow (sequence|map)( in block collection)? must (?:be sufficiently indented and )?end with a /.exec(message);
  const quote = /^Missing closing (['"])quote\b/.exec(message);
  if (flow) {
    const collection = flow[1] === 'sequence' ? '配列を ]' : 'マッピングを }';
    detail = flow[2] ? `インデントを確認し、${collection} で閉じてください` : `${collection} で閉じてください`;
  } else if (quote) {
    detail = `文字列を閉じる引用符 ${quote[1]} がありません`;
  }
  const position = error.linePos?.[0];
  return position ? `${detail}（${position.line} 行目、${position.col} 列目）` : detail;
}

export const MAX_CONTEXT_SIZE = 50 * 1024; // 50KB hard limit, shared with the references index

/**
 * Build the warning for an artifact whose `rules:` list is not an array of
 * strings. Names the offending index and what YAML actually produced there, so
 * a config that silently loses an entire rule set can be fixed without
 * bisecting the list by hand. A bare `-` item containing an unquoted ": " is the
 * common cause: YAML reads it as a mapping, so the hint points at quoting.
 */
function describeRulesShapeError(artifactId: string, rules: unknown): string {
  const base = `'${artifactId}' のルールは文字列配列である必要があります。このアーティファクトのルールは無視します`;

  if (!Array.isArray(rules)) {
    return `${base}。rules.${artifactId} は ${describeYamlType(rules)} です`;
  }

  const bad = rules
    .map((rule, index) => ({ rule, index }))
    .filter(({ rule }) => typeof rule !== 'string');

  if (bad.length === 0) {
    return base;
  }

  // Name every offending index with its own shape, so a mixed list does not
  // have to be re-bisected one item at a time.
  const details = bad
    .map(({ rule, index }) => `rules.${artifactId}[${index}] は ${describeYamlType(rule)} です`)
    .join('; ');

  // A bare `-` item with an unquoted ": " is the common cause: YAML reads it as
  // a mapping. Say so rather than leaving the reader to work out the quoting.
  const hasMapping = bad.some(({ rule }) => rule !== null && typeof rule === 'object' && !Array.isArray(rule));
  const hint = hasMapping
    ? ' — 引用符で囲まれていない ": " があると、YAML は項目をキーと値の組として読み取ります。文字列として扱うには、スカラー全体を引用符で囲んでください。'
    : '';

  return `${base}。${details}${hint}`;
}

/** Name a YAML value's shape in a warning, e.g. "a mapping" or "a number". */
function describeYamlType(value: unknown): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) return '入れ子のリスト';
  const type = typeof value;
  if (type === 'object') return 'マッピング';
  if (type === 'number' || type === 'boolean') return `${type}`;
  return `${type}`;
}

type Warn = (message: string) => void;

/** Settings that a project's config.yaml and a preset can both have. */
export type Settings = Pick<ProjectConfig, 'context' | 'rules' | 'operations'> & {
  schema?: string;
};

/**
 * Parses the settings that config.yaml and presets share. Each field is
 * checked on its own: a bad value is left out with a warning.
 */
export function parseSettings(raw: Record<string, unknown>, warn: Warn): Settings {
  const config: Settings = {};

  // Parse schema field using Zod
  const schemaField = z.string().min(1);
  const schemaResult = schemaField.safeParse(raw.schema);
  if (schemaResult.success) {
    config.schema = schemaResult.data;
  } else if (raw.schema !== undefined) {
    warn(`config の 'schema' フィールドが不正です（空でない文字列が必要）`);
  }

  // Parse context field with size limit
  if (raw.context !== undefined) {
    const contextField = z.string();
    const contextResult = contextField.safeParse(raw.context);

    if (contextResult.success) {
      const contextSize = Buffer.byteLength(contextResult.data, 'utf-8');
      if (contextSize > MAX_CONTEXT_SIZE) {
        warn(
          `context が大きすぎます (${(contextSize / 1024).toFixed(1)}KB, 上限: ${MAX_CONTEXT_SIZE / 1024}KB)`
        );
        warn(`context フィールドを無視します`);
      } else {
        config.context = contextResult.data;
      }
    } else {
      warn(`config の 'context' フィールドが不正です（文字列が必要）`);
    }
  }

  // Parse rules field using Zod
  if (raw.rules !== undefined) {
    const rulesField = z.record(z.string(), z.array(z.string()));

    // First check if it's an object structure (guard against null since typeof null === 'object')
    if (typeof raw.rules === 'object' && raw.rules !== null && !Array.isArray(raw.rules)) {
      // Artifact ids are intentionally not restricted to the built-in naming
      // convention, so keys such as "constructor" remain valid for custom
      // schemas. A null-prototype map preserves those keys as data without
      // letting "__proto__" mutate the lookup object's prototype.
      const parsedRules: Record<string, string[]> = Object.create(null);
      let hasValidRules = false;

      for (const [artifactId, rules] of Object.entries(raw.rules)) {
        const rulesArrayResult = z.array(z.string()).safeParse(rules);

        if (rulesArrayResult.success) {
          // Filter out empty strings
          const validRules = rulesArrayResult.data.filter((r) => r.length > 0);
          if (validRules.length > 0) {
            parsedRules[artifactId] = validRules;
            hasValidRules = true;
          }
          if (validRules.length < rulesArrayResult.data.length) {
            warn(
              `'${artifactId}' のルールに空文字があるため無視します`
            );
          }
        } else {
          warn(describeRulesShapeError(artifactId, rules));
        }
      }

      if (hasValidRules) {
        config.rules = parsedRules;
      }
    } else {
      warn(`config の 'rules' フィールドが不正です（オブジェクトが必要）`);
    }
  }

  const operations = parseOperations(raw.operations, warn);
  if (operations) {
    config.operations = operations;
  }

  return config;
}

/**
 * Read and parse openspec/config.yaml from project root.
 * Uses resilient parsing - validates each field independently using Zod safeParse.
 * Returns null if file doesn't exist.
 * Returns partial config if some fields are invalid (with warnings).
 *
 * Performance note (Jan 2025):
 * Benchmarks showed direct file reads are fast enough without caching:
 * - Typical config (1KB): ~0.5ms per read
 * - Large config (50KB): ~1.6ms per read
 * - Missing config: ~0.01ms per read
 * Config is read 1-2 times per command (schema resolution + instruction loading),
 * adding ~1-3ms total overhead. Caching would add complexity (mtime checks,
 * invalidation logic) for negligible benefit. Direct reads also ensure config
 * changes are reflected immediately without stale cache issues.
 *
 * @param projectRoot - The root directory of the project (where `openspec/` lives)
 * @returns Parsed config or null if file doesn't exist
 */
export function readProjectConfig(projectRoot: string): ProjectConfig | null {
  const configPath = resolveConfigFilePath(projectRoot);
  if (configPath === null) {
    return null; // No config is OK
  }

  try {
    const content = readFileSync(configPath, 'utf-8');
    const raw = parseConfigYaml(content);

    if (!raw || typeof raw !== 'object') {
      console.warn(`openspec/config.yaml は有効な YAML オブジェクトではありません`);
      return null;
    }

    const config: Partial<ProjectConfig> = parseSettings(raw, (message) => console.warn(message));

    const references = parseDeclarationList(raw.references);
    if (references) {
      config.references = references;
    }

    // Parse store pointer field: an id or a valid map, or dropped with a warning.
    // (Root resolution does NOT use this parse — it uses readStorePointer
    // below, which errors on malformed pointers instead of dropping.)
    if (raw.store !== undefined) {
      if (parseStoreDeclaration(raw.store).kind === 'ok') {
        config.store = raw.store as ProjectConfig['store'];
      } else {
        console.warn(
          `警告: ${configPathForWarnings(projectRoot)} 内の無効な store: フィールドを無視します（ストア ID または id と任意の checkout を含むマップを指定してください）。`
        );
      }
    }

    // Parse githubCopilot preferences (only cloudAgent is recognized today).
    if (raw.githubCopilot !== undefined) {
      if (
        typeof raw.githubCopilot === 'object' &&
        raw.githubCopilot !== null &&
        !Array.isArray(raw.githubCopilot)
      ) {
        const cloudAgent = (raw.githubCopilot as Record<string, unknown>).cloudAgent;
        if (typeof cloudAgent === 'boolean') {
          config.githubCopilot = { cloudAgent };
        } else if (cloudAgent !== undefined) {
          console.warn(`設定内の 'githubCopilot.cloudAgent' フィールドが無効です（真偽値でなければなりません）`);
        }
      } else {
        console.warn(`設定内の 'githubCopilot' フィールドが無効です（オブジェクトでなければなりません）`);
      }
    }

    // Parse skillsScope: the team's choice of where this project's skills live.
    if (raw.skillsScope !== undefined) {
      if (raw.skillsScope === 'project' || raw.skillsScope === 'global') {
        config.skillsScope = raw.skillsScope;
      } else {
        console.warn(`設定の 'skillsScope' フィールドが無効です（"project" または "global" を指定してください）`);
      }
    }

    // Return partial config even if some fields failed
    return Object.keys(config).length > 0 ? (config as ProjectConfig) : null;
  } catch (error) {
    console.warn(
      `警告: ${configPathForWarnings(projectRoot)} を解析できないため無視します（${formatConfigYamlError(error)}）。`
    );
    return null;
  }
}

/**
 * 設定ファイルの読み取り不能・YAML 構文不正を、警告を出さずに調べる。
 * readProjectConfig は警告して無視するため、validate ではこの結果で失敗とし、
 * CI に非ゼロの終了コードを返す（#1892）。
 */
export function readConfigParseError(
  projectRoot: string
): { kind: 'read' | 'parse'; filePath: string; message: string } | null {
  const filePath = resolveConfigFilePath(projectRoot);
  if (filePath === null) {
    return null;
  }
  let content: string;
  try {
    content = readFileSync(filePath, 'utf-8');
  } catch (error) {
    const message = error instanceof Error ? error.message.split('\n')[0] : String(error);
    return { kind: 'read', filePath, message };
  }
  try {
    parseConfigYaml(content);
    return null;
  } catch (error) {
    return { kind: 'parse', filePath, message: formatConfigYamlError(error) };
  }
}

function configPathForWarnings(projectRoot: string): string {
  return resolveConfigFilePath(projectRoot) ?? path.join(projectRoot, 'openspec', 'config.yaml');
}

/**
 * Validate artifact IDs in rules against the artifacts of every available
 * schema. The `rules:` map is global, but each change can use a different
 * schema, so a key is only unknown when it matches no artifact in ANY schema.
 * Returns warnings for keys that are unknown everywhere.
 *
 * @param rules - The rules object from config
 * @param validArtifactIds - Set of valid artifact IDs across all schemas
 * @returns Array of warning messages for unknown artifact IDs
 */
export function validateConfigRules(
  rules: Record<string, string[]>,
  validArtifactIds: Set<string>
): string[] {
  const warnings: string[] = [];

  for (const artifactId of Object.keys(rules)) {
    if (!validArtifactIds.has(artifactId)) {
      const validIds = Array.from(validArtifactIds).sort().join(', ');
      warnings.push(
        `rules 内の不明なアーティファクト ID: "${artifactId}"。` +
          `利用できるスキーマのいずれにも該当するアーティファクトがありません。既知のアーティファクト ID: ${validIds}`
      );
    }
  }

  return warnings;
}

/**
 * Suggest valid schema names when user provides invalid schema.
 * Uses fuzzy matching to find similar names.
 *
 * @param invalidSchemaName - The invalid schema name from config
 * @param availableSchemas - List of available schemas with their type (built-in or project-local)
 * @returns Error message with suggestions and available schemas
 */
export function suggestSchemas(
  invalidSchemaName: string,
  availableSchemas: { name: string; isBuiltIn: boolean }[]
): string {
  // Simple fuzzy match: Levenshtein distance
  function levenshtein(a: string, b: string): number {
    const matrix: number[][] = [];
    for (let i = 0; i <= b.length; i++) {
      matrix[i] = [i];
    }
    for (let j = 0; j <= a.length; j++) {
      matrix[0][j] = j;
    }
    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    return matrix[b.length][a.length];
  }

  // Find closest matches (distance <= 3)
  const suggestions = availableSchemas
    .map((s) => ({ ...s, distance: levenshtein(invalidSchemaName, s.name) }))
    .filter((s) => s.distance <= 3)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 3);

  const builtIn = availableSchemas.filter((s) => s.isBuiltIn).map((s) => s.name);
  const projectLocal = availableSchemas.filter((s) => !s.isBuiltIn).map((s) => s.name);

  let message = `openspec/config.yaml に指定されたスキーマ '${invalidSchemaName}' が見つかりません\n\n`;

  if (suggestions.length > 0) {
    message += `次のいずれかではありませんか？\n`;
    suggestions.forEach((s) => {
      const type = s.isBuiltIn ? '組み込み' : 'プロジェクトローカル';
      message += `  - ${s.name} (${type})\n`;
  });
    message += '\n';
  }

  message += `利用可能なスキーマ:\n`;
  if (builtIn.length > 0) {
    message += `  組み込み: ${builtIn.join(', ')}\n`;
  }
  if (projectLocal.length > 0) {
    message += `  プロジェクトローカル: ${projectLocal.join(', ')}\n`;
  } else {
    message += `  プロジェクトローカル: (見つかりません)\n`;
  }

  message += `\n対処: openspec/config.yaml を編集し、'schema: ${invalidSchemaName}' を有効なスキーマ名に変更してください`;

  return message;
}

// -----------------------------------------------------------------------------
// Store pointer (declared default store)
// -----------------------------------------------------------------------------

export type StoreCheckoutMode = 'shared' | 'dedicated';
export type StorePointerMalformed = 'unparseable' | 'non_string' | 'invalid_map';

export interface StorePointerRead {
  /** The declared store id, when present and valid. */
  value?: string;
  /** Set when the pointer cannot be trusted: the config file could not be
   * read as YAML, or the store key is present but is neither an id nor a
   * valid map. An empty or comments-only config is NOT malformed - it simply
   * has no pointer. */
  malformed?: StorePointerMalformed;
  /**
   * Which checkout of the declared store this project uses. `dedicated`
   * requires a binding for this project directory (see store/binding.ts).
   * Absent means `shared`: the globally registered checkout.
   */
  checkout?: StoreCheckoutMode;
  /** Absolute path of the config file actually read, or null when none exists. */
  filePath: string | null;
}

export type StoreDeclaration =
  | { kind: 'ok'; id: string; checkout?: StoreCheckoutMode }
  | { kind: 'non_string' }
  | { kind: 'invalid_map' };

/**
 * The two shapes of `store:`. A plain id means the registered checkout. The
 * map form keeps store settings under `store:`, and a CLI that predates it
 * refuses the map instead of quietly using the shared checkout. Strict: an
 * unknown key or value is an error, never a default.
 */
export function parseStoreDeclaration(value: unknown): StoreDeclaration {
  if (typeof value === 'string') {
    return { kind: 'ok', id: value };
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return { kind: 'non_string' };
  }
  const { id, checkout, ...unknown } = value as Record<string, unknown>;
  if (
    typeof id !== 'string' ||
    Object.keys(unknown).length > 0 ||
    (checkout !== undefined && checkout !== 'shared' && checkout !== 'dedicated')
  ) {
    return { kind: 'invalid_map' };
  }
  return { kind: 'ok', id, ...(checkout ? { checkout } : {}) };
}

/**
 * Warning-silent targeted read of the `store:` pointer. Used by root
 * resolution (which must not re-emit the resilient parser's field
 * warnings) and by `openspec init`'s pointer guard. Unlike
 * `readProjectConfig`, a malformed value is REPORTED, not dropped —
 * a dropped pointer would silently flip where work lands.
 */
export function readStorePointer(projectRoot: string): StorePointerRead {
  const configPath = resolveConfigFilePath(projectRoot);
  if (configPath === null) {
    return { filePath: null };
  }

  try {
    const raw = parseConfigYaml(readFileSync(configPath, 'utf-8'));
    // Empty, comments-only, or non-mapping configs carry no pointer;
    // they are imperfect, not malformed (readProjectConfig owns the
    // field warnings for those).
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return { filePath: configPath };
    }
    const value = (raw as Record<string, unknown>).store;
    if (value === undefined) {
      return { filePath: configPath };
    }
    const declaration = parseStoreDeclaration(value);
    if (declaration.kind !== 'ok') {
      return { malformed: declaration.kind, filePath: configPath };
    }
    return {
      value: declaration.id,
      ...(declaration.checkout ? { checkout: declaration.checkout } : {}),
      filePath: configPath,
    };
  } catch {
    return { malformed: 'unparseable', filePath: configPath };
  }
}

/** Shared .yaml/.yml probe used by readProjectConfig and readStorePointer. */
export function resolveConfigFilePath(projectRoot: string): string | null {
  const yamlPath = path.join(projectRoot, 'openspec', 'config.yaml');
  if (existsSync(yamlPath)) {
    return yamlPath;
  }
  const ymlPath = path.join(projectRoot, 'openspec', 'config.yml');
  return existsSync(ymlPath) ? ymlPath : null;
}

/** Human rendering of a malformed pointer reason, shared by every surface. */
export function storePointerProblem(reason: StorePointerMalformed): string {
  switch (reason) {
    case 'unparseable':
      return '設定ファイルを YAML として読み取れませんでした';
    case 'non_string':
      return 'store キーにはストア ID または id と任意の checkout を含むマップを指定してください';
    case 'invalid_map':
      return "store マップには id が必須です。追加できるのは checkout だけで、値は 'shared' または 'dedicated' です";
  }
}

/** The edit that repairs a malformed pointer, shared by every surface. */
export function storePointerFix(reason: StorePointerMalformed, filePath: string): string {
  switch (reason) {
    case 'unparseable':
      return `${filePath} の YAML 構文を修正してください。`;
    case 'non_string':
      return `${filePath} の store キーに登録済みのストア ID を指定するか、キーを削除してください。`;
    case 'invalid_map':
      return `${filePath} の store に ID または id と任意の checkout（'shared' または 'dedicated'）を含むマップを指定してください。`;
  }
}

export interface OpenSpecDirClassification {
  /**
   * True when openspec/specs or openspec/changes exists as a directory
   * that is not itself a store root.
   */
  hasPlanningShape: boolean;
  pointer: StorePointerRead;
}

/**
 * One classification for "real root vs config-only pointer dir", shared
 * by root resolution and the init pointer guard so they can never
 * disagree (slice 3.2).
 *
 * A specs/ or changes/ directory carrying store metadata is a store at
 * the recommended `~/openspec/<id>` layout whose id is `specs` or
 * `changes`, not planning content of the directory above it. Counting it
 * would make $HOME the phantom root the qualifying walk exists to prevent.
 */
export function classifyOpenSpecDir(projectRoot: string): OpenSpecDirClassification {
  const openspecDir = path.join(projectRoot, 'openspec');
  const hasPlanningShape =
    isPlanningDirectorySync(path.join(openspecDir, 'specs')) ||
    isPlanningDirectorySync(path.join(openspecDir, 'changes'));
  return { hasPlanningShape, pointer: readStorePointer(projectRoot) };
}

function isPlanningDirectorySync(candidatePath: string): boolean {
  return isDirectorySync(candidatePath) && !existsSync(getStoreMetadataPath(candidatePath));
}

function isDirectorySync(candidatePath: string): boolean {
  try {
    return statSync(candidatePath).isDirectory();
  } catch {
    return false;
  }
}
