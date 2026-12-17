import type { Ora } from 'ora';
import path from 'path';
import {
  describeNestedChange,
  findNestedChangesIn,
  NESTED_CHANGE_ISSUE_MARKER,
} from '../utils/nested-change.js';
import { Validator } from '../core/validation/validator.js';
import type { ValidationIssue } from '../core/validation/types.js';
import { VALIDATION_MESSAGES } from '../core/validation/constants.js';
import {
  resolveRootForCommand,
  toRootOutput,
  withStoreFlag,
  type ResolvedOpenSpecRoot,
  isStoreSelectedRoot,
} from '../core/root-selection.js';
import { canRenderSpinner, isInteractive, resolveNoInteractive } from '../utils/interactive.js';
import { getSpecIds } from '../utils/item-discovery.js';
import { getAvailableChanges } from './workflow/shared.js';
import { nearestMatches } from '../utils/match.js';
import { promises as fs } from 'fs';
import { getTaskProgressDetailForChange, type SchemaGlobCache } from '../utils/task-progress.js';
import { loadChangePreset } from '../utils/change-metadata.js';
import { FileSystemUtils } from '../utils/file-system.js';
import { folderStyleNameProblem } from '../core/id.js';
import { readConfigParseError } from '../core/project-config.js';
import { checkLifecycleConfigs } from '../core/lifecycle.js';

type ItemType = 'change' | 'spec';
/** `validate --all` の一括結果にはプロジェクト設定の検証も含める。 */
type BulkItemType = ItemType | 'config';

interface ExecuteOptions {
  all?: boolean;
  changes?: boolean;
  specs?: boolean;
  archived?: boolean;
  report?: string;
  type?: string;
  strict?: boolean;
  json?: boolean;
  noInteractive?: boolean;
  interactive?: boolean; // Commander sets this to false when --no-interactive is used
  concurrency?: string;
  store?: string;
  storePath?: string;
}

interface BulkItemResult {
  id: string;
  type: BulkItemType;
  valid: boolean;
  issues: { level: 'ERROR' | 'WARNING' | 'INFO'; path: string; message: string }[];
  durationMs: number;
}

type BulkScope = 'all' | 'changes' | 'specs' | 'archived';

interface BulkValidationResult<T extends BulkItemResult = BulkItemResult> {
  items: T[];
  summary: {
    totals: { items: number; passed: number; failed: number };
    byType: Partial<Record<BulkItemType, { items: number; passed: number; failed: number }>>;
  };
  root: ReturnType<typeof toRootOutput>;
}

/** findings は full-v1 の items を部分化したものではなく、独立したレポートである。 */
export function projectValidationFindings<T extends BulkItemResult>(full: BulkValidationResult<T>, scope: BulkScope) {
  const itemFindings = full.items.filter(item => item.issues.length > 0);
  return {
    report: {
      kind: 'validation-findings' as const,
      version: '1.0' as const,
      scope,
      returnedItems: itemFindings.length,
      totalItems: full.summary.totals.items,
    },
    itemFindings,
    summary: full.summary,
    root: full.root,
  };
}

export class ValidateCommand {
  async execute(itemName: string | undefined, options: ExecuteOptions = {}): Promise<void> {
    const bulk = options.all || options.changes || options.specs;
    let findingsScope: BulkScope | undefined;
    if (options.report !== undefined) {
      const message = options.report !== 'full' && options.report !== 'findings'
        ? `未知の検証レポート '${options.report}' です。`
        : itemName !== undefined
          ? '検証レポートと項目名は同時に指定できません。'
          : options.archived && bulk
            ? '検証レポートでアーカイブ済みとアクティブの対象範囲を同時に指定できません。'
            : !options.archived && !bulk
              ? '検証レポートには一括検証の対象範囲を明示する必要があります。'
              : undefined;
      if (message) {
        const fix = '項目名を指定せず、--report full|findings を --all、--changes、--specs、--archived のいずれかと組み合わせてください。アーカイブ済みとアクティブの対象範囲は同時に指定しないでください。';
        if (options.json) {
          console.log(JSON.stringify({ status: [{ severity: 'error', code: 'invalid_validation_report_request', message, fix }] }, null, 2));
        } else {
          console.error(`エラー: ${message}`);
          console.error(`修正方法: ${fix}`);
        }
        process.exitCode = 1;
        return;
      }
      if (options.report === 'findings') {
        findingsScope = options.archived ? 'archived'
          : options.all || (options.changes && options.specs) ? 'all'
            : options.changes ? 'changes' : 'specs';
      }
    }
    const root = await resolveRootForCommand(options, {
      json: options.json,
      ...(bulk ? { allowImplicitRoot: false } : {}),
    });
    if (!root) {
      return;
    }

    // 他のコマンドは読めない・解析できない設定を警告だけで無視するため、
    // CI では validate で検出する（#1892）。
    const configError = readConfigParseError(root.path);
    if (configError) {
      const unreadable = configError.kind === 'read';
      const message = unreadable
        ? `${configError.filePath} を読み取れませんでした（${configError.message}）。`
        : `${configError.filePath} を解析できませんでした（${configError.message}）。`;
      const fix = unreadable
        ? `${configError.filePath} を読み取り可能なファイルにするか、削除してください。`
        : `${configError.filePath} の YAML 構文を修正してください。`;
      const code = unreadable ? 'unreadable_config' : 'unparseable_config';
      if (options.json) {
        console.log(JSON.stringify({ status: [{ severity: 'error', code, message, fix }] }, null, 2));
      } else {
        console.error(`エラー: ${message}`);
        console.error(`修正: ${fix}`);
      }
      process.exitCode = 1;
      return;
    }

    const interactive = isInteractive(options);

    // Archived-task linting is its own scope: it checks task completion of
    // already-archived changes, not delta specs (whose operations are already
    // applied). Handled before the other bulk flags so `--archived` is explicit
    // and never alters an existing invocation's behavior (#205).
    if (options.archived) {
      await this.runArchivedTaskValidation(root, {
        json: !!options.json,
        noInteractive: resolveNoInteractive(options),
        findingsScope,
      });
      return;
    }

    // Handle bulk flags first
    if (bulk) {
      await this.runBulkValidation(root, {
        changes: !!options.all || !!options.changes,
        specs: !!options.all || !!options.specs,
        config: !!options.all,
      }, { strict: !!options.strict, json: !!options.json, concurrency: options.concurrency, noInteractive: resolveNoInteractive(options), findingsScope });
      return;
    }

    // No item and no flags
    if (!itemName) {
      if (interactive) {
        await this.runInteractiveSelector(root, { strict: !!options.strict, json: !!options.json, concurrency: options.concurrency });
        return;
      }
      this.printNonInteractiveHint(root);
      process.exitCode = 1;
      return;
    }

    // Direct item validation with type detection or override
    const typeOverride = this.normalizeType(options.type);
    await this.validateDirectItem(root, itemName, { typeOverride, strict: !!options.strict, json: !!options.json });
  }

  private normalizeType(value?: string): ItemType | undefined {
    if (!value) return undefined;
    const v = value.toLowerCase();
    if (v === 'change' || v === 'spec') return v;
    return undefined;
  }

  /**
   * Resolve change IDs by directory existence within the resolved root — the
   * same rule `openspec status`/`instructions` use (`getAvailableChanges`) —
   * rather than requiring `proposal.md`. This lets `validate` resolve a
   * scaffolded or still-authoring change that the sibling commands already
   * resolve (#1182). Sorted to preserve the prior `getActiveChangeIds` ordering.
   */
  private async listChangeIds(root: ResolvedOpenSpecRoot): Promise<string[]> {
    const ids = await getAvailableChanges(root.path, root.changesDir);
    return ids.sort();
  }

  private async runInteractiveSelector(root: ResolvedOpenSpecRoot, opts: { strict: boolean; json: boolean; concurrency?: string }): Promise<void> {
    const { select } = await import('@inquirer/prompts');
    const choice = await select({
      message: '何を検証しますか？',
      choices: [
        { name: 'すべて（変更 + 仕様）', value: 'all' },
        { name: '変更をすべて', value: 'changes' },
        { name: '仕様をすべて', value: 'specs' },
        { name: '変更または仕様を選択', value: 'one' },
      ],
    });

    if (choice === 'all') return this.runBulkValidation(root, { changes: true, specs: true }, opts);
    if (choice === 'changes') return this.runBulkValidation(root, { changes: true, specs: false }, opts);
    if (choice === 'specs') return this.runBulkValidation(root, { changes: false, specs: true }, opts);

    // one
    const [changes, specs] = await Promise.all([this.listChangeIds(root), getSpecIds(root.path)]);
    const items: { name: string; value: { type: ItemType; id: string } }[] = [];
    items.push(...changes.map(id => ({ name: `change/${id}`, value: { type: 'change' as const, id } })));
    items.push(...specs.map(id => ({ name: `spec/${id}`, value: { type: 'spec' as const, id } })));
    if (items.length === 0) {
      console.error('検証できる項目が見つかりません。');
      process.exitCode = 1;
      return;
    }
    const picked = await select<{ type: ItemType; id: string }>({ message: '検証する項目を選択してください', choices: items });
    await this.validateByType(root, picked.type, picked.id, opts);
  }

  private printNonInteractiveHint(root: ResolvedOpenSpecRoot): void {
    console.error('検証対象がありません。次のいずれかを試してください:');
    console.error(`  ${withStoreFlag(root, 'openspec validate --all')}`);
    console.error(`  ${withStoreFlag(root, 'openspec validate --changes')}`);
    console.error(`  ${withStoreFlag(root, 'openspec validate --specs')}`);
    console.error(`  ${withStoreFlag(root, 'openspec validate <item-name>')}`);
    console.error('または対話モードのターミナルで実行してください。');
  }

  private async validateDirectItem(root: ResolvedOpenSpecRoot, itemName: string, opts: { typeOverride?: ItemType; strict: boolean; json: boolean }): Promise<void> {
    const [changes, specs] = await Promise.all([this.listChangeIds(root), getSpecIds(root.path)]);
    const isChange = changes.includes(itemName);
    const isSpec = specs.includes(itemName);

    const type = opts.typeOverride ?? (isChange ? 'change' : isSpec ? 'spec' : undefined);

    if (!type) {
      const suggestions = nearestMatches(itemName, [...changes, ...specs]);
      const message = suggestions.length
        ? `不明な項目 '${itemName}' です。次のいずれかですか: ${suggestions.join(', ')}?`
        : `不明な項目 '${itemName}' です。`;
      if (opts.json) {
        console.log(
          JSON.stringify(
            { status: [{ severity: 'error', code: 'unknown_item', message }] },
            null,
            2
          )
        );
      } else {
        console.error(message);
      }
      process.exitCode = 1;
      return;
    }

    if (!opts.typeOverride && isChange && isSpec) {
      if (opts.json) {
        console.log(
          JSON.stringify(
            {
              status: [
                {
                  severity: 'error',
                  code: 'ambiguous_item',
                  message: `項目 '${itemName}' は変更と spec の両方に一致するため曖昧です。`,
                  fix: '--type change|spec を指定してください。',
                },
              ],
            },
            null,
            2
          )
        );
        process.exitCode = 1;
        return;
      }
      console.error(`項目 '${itemName}' は変更と仕様の両方に該当し、あいまいです。`);
      // The noun-form commands are cwd-based and cannot reach a selected store.
      if (isStoreSelectedRoot(root)) {
        console.error('--type change|spec を指定してください。');
      } else {
        console.error('--type change|spec を指定するか、openspec change validate / openspec spec validate を使用してください。');
      }
      process.exitCode = 1;
      return;
    }

    await this.validateByType(root, type, itemName, opts);
  }

  /**
   * A namespace folder wrapping nested change directories has no deltas of its
   * own and never will. The usual "add a delta spec" error points the author at
   * a directory that is not the change, so the nesting is reported instead
   * (#1846). Returns undefined for every ordinary change.
   */
  private async nestedChangeReport(
    root: ResolvedOpenSpecRoot,
    id: string
  ): Promise<{ valid: false; issues: ValidationIssue[] } | undefined> {
    const nested = await findNestedChangesIn(root.changesDir, id);
    if (!nested) return undefined;
    return {
      valid: false,
      issues: [{ level: 'ERROR', path: 'file', message: describeNestedChange(nested) }],
    };
  }

  private async validateByType(root: ResolvedOpenSpecRoot, type: ItemType, id: string, opts: { strict: boolean; json: boolean }): Promise<void> {
    // `--type` skips the membership check above, so the name still has to be
    // guarded before it is joined onto a directory. `show` already rejects a
    // traversing id.
    //
    // Spec ids are nested (`specs/<area>/<capability>/spec.md`, #1353), so the
    // guard runs per segment - rejecting the whole id for containing a `/`
    // would break every nested capability, including the hint that
    // `validate --specs` prints. Change names are flat, so they keep the
    // whole-value check.
    const nameProblem =
      type === 'change'
        ? folderStyleNameProblem(id, '変更名')
        : (id.split('/').map((segment) => folderStyleNameProblem(segment, '仕様 ID')).find(Boolean) ?? null);
    if (nameProblem) {
      if (opts.json) {
        console.log(
          JSON.stringify(
            { status: [{ severity: 'error', code: 'invalid_item', message: nameProblem }] },
            null,
            2
          )
        );
      } else {
        console.error(nameProblem);
      }
      process.exitCode = 1;
      return;
    }
    const validator = new Validator(opts.strict);
    if (type === 'change') {
      const changeDir = path.join(root.changesDir, id);
      const start = Date.now();
      const nestedReport = await this.nestedChangeReport(root, id);
      if (nestedReport) {
        this.printReport('change', id, nestedReport, Date.now() - start, opts.json, root);
        process.exitCode = 1;
        return;
      }
      loadChangePreset(changeDir, root.path);
      const report = await validator.validateChangeDeltaSpecs(changeDir, {
        mainSpecsDir: root.specsDir,
        projectRoot: root.path,
      });
      const durationMs = Date.now() - start;
      this.printReport('change', id, report, durationMs, opts.json, root);
      // Non-zero exit if invalid (keeps enriched output test semantics)
      process.exitCode = report.valid ? 0 : 1;
      return;
    }
    const file = path.join(root.specsDir, id, 'spec.md');
    const start = Date.now();
    const report = await validator.validateSpec(file);
    const durationMs = Date.now() - start;
    this.printReport('spec', id, report, durationMs, opts.json, root);
    process.exitCode = report.valid ? 0 : 1;
  }

  private printReport(type: ItemType, id: string, report: { valid: boolean; issues: any[] }, durationMs: number, json: boolean, root: ResolvedOpenSpecRoot): void {
    if (json) {
      const out = { items: [{ id, type, valid: report.valid, issues: report.issues, durationMs }], summary: { totals: { items: 1, passed: report.valid ? 1 : 0, failed: report.valid ? 0 : 1 }, byType: { [type]: { items: 1, passed: report.valid ? 1 : 0, failed: report.valid ? 0 : 1 } } }, version: '1.0', root: toRootOutput(root) };
      console.log(JSON.stringify(out, null, 2));
      return;
    }
    if (report.valid) {
      console.log(`${type === 'change' ? '変更' : '仕様'} '${id}' は有効です`);
    } else {
      console.error(`${type === 'change' ? '変更' : '仕様'} '${id}' に問題があります`);
    }
    for (const issue of report.issues) {
      const prefix = issue.level === 'ERROR' ? '✗' : issue.level === 'WARNING' ? '⚠' : 'ℹ';
      console.error(`${prefix} [${issue.level}] ${issue.path}: ${issue.message}`);
    }
    if (!report.valid) {
      this.printNextSteps(type, id, root, report.issues);
    }
  }

  private printNextSteps(type: ItemType, id: string, root: ResolvedOpenSpecRoot, issues: Array<{ message: string }> = []): void {
    const bullets: string[] = [];
    // The delta-authoring bullets contradict a marker-related error ("add
    // deltas" vs "remove skip_specs or the files"), so branch on the exact
    // marker messages - the generic no-deltas guidance also mentions
    // skip_specs, which must not trigger this.
    const conflictIssue = issues.some(i =>
      i.message.includes(VALIDATION_MESSAGES.CHANGE_SKIP_SPECS_CONFLICT)
    );
    const invalidMarkerIssue = issues.some(i =>
      i.message.includes(VALIDATION_MESSAGES.CHANGE_SKIP_SPECS_INVALID_METADATA)
    );
    // A namespace folder has no deltas to author, so the delta-authoring
    // bullets below would point at a directory that is not the change (#1846).
    const nestedIssue = issues.some(i => i.message.includes(NESTED_CHANGE_ISSUE_MARKER));
    if (type === 'change' && nestedIssue) {
      bullets.push('- 入れ子の各変更を openspec/changes/ の直下へ移動し、名前空間を変更名に組み込んでください');
      bullets.push('- ドメインごとに入れ子にできるのは仕様のみです。変更ディレクトリは常に同じ階層に配置します');
    } else if (type === 'change' && conflictIssue) {
      bullets.push('- この変更は skip_specs（仕様差分なし）を宣言しています。specs/ 配下のファイルを削除するか、要件が変わる場合は .openspec.yaml から skip_specs を削除してください');
      bullets.push('- skip_specs は .openspec.yaml が有効な変更メタデータの場合のみ使用できます（既知のスキーマまたはリンク済みのプリセットが必要です）');
    } else if (type === 'change' && invalidMarkerIssue) {
      bullets.push('- skip_specs マーカーを使用できるよう .openspec.yaml を修正してください（既知のスキーマまたはリンク済みのプリセットが必要です）');
      bullets.push('- または .openspec.yaml から skip_specs を削除し、仕様差分を追加してください');
    } else if (type === 'change') {
      bullets.push('- 変更に specs/ 配下の差分があることを確認（## ADDED/MODIFIED/REMOVED/RENAMED Requirements 見出しを使用）');
      bullets.push('- 各 Requirement には少なくとも1つの #### Scenario: ブロックが必要');
      bullets.push(`- 解析済みデルタを確認: ${withStoreFlag(root, `openspec show ${id} --json --deltas-only`)}`);
    } else {
      bullets.push('- 仕様に ## Purpose と ## Requirements セクションがあることを確認');
      bullets.push('- 各 Requirement には少なくとも1つの #### Scenario: ブロックが必要');
      bullets.push('- --json で再実行すると構造化レポートを確認できます');
    }
    console.error('次のステップ:');
    bullets.forEach(b => console.error(`  ${b}`));
  }

  private printFindingsReport(full: BulkValidationResult, scope: BulkScope, json: boolean, root: ResolvedOpenSpecRoot): void {
    const findings = projectValidationFindings(full, scope);
    if (json) {
      console.log(JSON.stringify(findings, null, 2));
      return;
    }
    console.log(`対象範囲: ${scope}（${findings.report.totalItems}件）`);
    if (findings.itemFindings.length === 0) {
      console.log('検出事項のある項目はありません。');
    }
    for (const item of findings.itemFindings) {
      console.error(`${item.type}/${item.id}`);
      for (const issue of item.issues) {
        console.error(`  [${issue.level}] ${issue.path}: ${issue.message}`);
      }
    }
    const totals = findings.summary.totals;
    console.log(`合計: ${totals.passed}件成功、${totals.failed}件失敗（全${totals.items}件）`);
    if (scope !== 'archived') this.printBulkDetails(full.items, root);
  }

  private printBulkDetails(results: BulkItemResult[], root: ResolvedOpenSpecRoot): void {
    const firstFailure = results.find((res) => !res.valid);
    if (firstFailure?.type === 'config') {
      console.log(`詳細: ${withStoreFlag(root, 'openspec lifecycle actions')}`);
    } else if (firstFailure) {
      const storeFlag = isStoreSelectedRoot(root) ? ` --store ${root.storeId}` : '';
      console.log(
        `詳細: openspec validate ${firstFailure.id} --type ${firstFailure.type}${storeFlag}`
      );
    }
  }

  private async runBulkValidation(root: ResolvedOpenSpecRoot, scope: { changes: boolean; specs: boolean; config?: boolean }, opts: { strict: boolean; json: boolean; concurrency?: string; noInteractive?: boolean; findingsScope?: BulkScope }): Promise<void> {
    let spinner: Ora | undefined;
    if (!opts.json && isInteractive(opts) && canRenderSpinner()) {
      const { default: ora } = await import('ora');
      spinner = ora('検証中...').start();
    }
    const [changeIds, specIds] = await Promise.all([
      scope.changes ? this.listChangeIds(root) : Promise.resolve<string[]>([]),
      scope.specs ? getSpecIds(root.path) : Promise.resolve<string[]>([]),
    ]);

    const DEFAULT_CONCURRENCY = 6;
    const maxSuggestions = 5; // used by nearestMatches
    const concurrency = normalizeConcurrency(opts.concurrency) ?? normalizeConcurrency(process.env.OPENSPEC_CONCURRENCY) ?? DEFAULT_CONCURRENCY;
    const validator = new Validator(opts.strict);
    const queue: Array<() => Promise<BulkItemResult>> = [];

    for (const id of changeIds) {
      queue.push(async () => {
        const start = Date.now();
        const changeDir = path.join(root.changesDir, id);
        const nestedReport = await this.nestedChangeReport(root, id);
        if (nestedReport) {
          return {
            id,
            type: 'change' as const,
            valid: false,
            issues: nestedReport.issues,
            durationMs: Date.now() - start,
          };
        }
        loadChangePreset(changeDir, root.path);
        const report = await validator.validateChangeDeltaSpecs(changeDir, {
          mainSpecsDir: root.specsDir,
          projectRoot: root.path,
        });
        const durationMs = Date.now() - start;
        return { id, type: 'change' as const, valid: report.valid, issues: report.issues, durationMs };
      });
    }
    // ライフサイクル設定を厳密に検証するのは --all のときだけ。
    // 設定に誤りがあっても --specs、--changes、個別の検証は実行できる。
    const lifecycleIssues = scope.config ? checkLifecycleConfigs(root) : null;
    const configResults: BulkItemResult[] = lifecycleIssues === null ? [] : [{
      id: 'lifecycle',
      type: 'config',
      valid: lifecycleIssues.length === 0,
      issues: lifecycleIssues.map((message) => ({ level: 'ERROR' as const, path: 'lifecycle', message })),
      durationMs: 0,
    }];
    for (const id of specIds) {
      queue.push(async () => {
        const start = Date.now();
        const file = path.join(root.specsDir, id, 'spec.md');
        const report = await validator.validateSpec(file);
        const durationMs = Date.now() - start;
        return { id, type: 'spec' as const, valid: report.valid, issues: report.issues, durationMs };
      });
    }

    if (queue.length === 0 && configResults.length === 0) {
      spinner?.stop();

      const summary = {
        totals: { items: 0, passed: 0, failed: 0 },
        byType: {
          ...(scope.changes ? { change: { items: 0, passed: 0, failed: 0 } } : {}),
          ...(scope.specs ? { spec: { items: 0, passed: 0, failed: 0 } } : {}),
        },
      } as const;

      if (opts.findingsScope) {
        this.printFindingsReport({ items: [], summary, root: toRootOutput(root) }, opts.findingsScope, opts.json, root);
      } else if (opts.json) {
        const out = { items: [] as BulkItemResult[], summary, version: '1.0', root: toRootOutput(root) };
        console.log(JSON.stringify(out, null, 2));
      } else {
        console.log('検証対象がありません。');
      }

      process.exitCode = 0;
      return;
    }

    const results: BulkItemResult[] = [];
    let index = 0;
    let running = 0;
    let passed = 0;
    let failed = 0;

    // 設定だけを検証する場合、キューが空で next() は完了しない。
    if (queue.length > 0) await new Promise<void>((resolve) => {
      const next = () => {
        while (running < concurrency && index < queue.length) {
          const currentIndex = index++;
          const task = queue[currentIndex];
          running++;
          if (spinner) spinner.text = `検証中 (${currentIndex + 1}/${queue.length})...`;
          task()
            .then(res => {
              results.push(res);
              if (res.valid) passed++; else failed++;
            })
            .catch((error: any) => {
              const message = error?.message || '不明なエラー';
              const res: BulkItemResult = { id: getPlannedId(currentIndex, changeIds, specIds) ?? 'unknown', type: getPlannedType(currentIndex, changeIds, specIds) ?? 'change', valid: false, issues: [{ level: 'ERROR', path: 'file', message }], durationMs: 0 };
              results.push(res);
              failed++;
            })
            .finally(() => {
              running--;
              if (index >= queue.length && running === 0) resolve();
              else next();
            });
        }
      };
      next();
    });

    spinner?.stop();

    results.sort((a, b) => a.id.localeCompare(b.id));
    for (const res of configResults) {
      results.push(res);
      if (res.valid) passed++; else failed++;
    }
    const summary = {
      totals: { items: results.length, passed, failed },
      byType: {
        ...(scope.changes ? { change: summarizeType(results, 'change') } : {}),
        ...(scope.specs ? { spec: summarizeType(results, 'spec') } : {}),
        ...(configResults.length > 0 ? { config: summarizeType(results, 'config') } : {}),
      },
    } as const;

    if (opts.findingsScope) {
      this.printFindingsReport({ items: results, summary, root: toRootOutput(root) }, opts.findingsScope, opts.json, root);
    } else if (opts.json) {
      const out = { items: results, summary, version: '1.0', root: toRootOutput(root) };
      console.log(JSON.stringify(out, null, 2));
    } else {
      for (const res of results) {
        if (res.valid) console.log(`✓ ${res.type}/${res.id}`);
        else console.error(`✗ ${res.type}/${res.id}`);
        for (const issue of res.issues) {
          const prefix = issue.level === 'ERROR' ? '✗' : issue.level === 'WARNING' ? '⚠' : 'ℹ';
          console.error(`  ${prefix} [${issue.level}] ${issue.path}: ${issue.message}`);
        }
      }
      console.log(`結果: 成功 ${summary.totals.passed} / 失敗 ${summary.totals.failed} （計 ${summary.totals.items} 件）`);
      this.printBulkDetails(results, root);
    }

    process.exitCode = failed > 0 ? 1 : 0;
  }

  /**
   * Lists archived change ids from the resolved root's archive directory,
   * mirroring `getArchivedChangeIds` but store-aware (uses `root.archiveDir`
   * rather than a cwd-relative path). Directories only, hidden entries skipped.
   *
   * Only a missing archive directory (ENOENT) is an empty list; a permission
   * error, an I/O error, or an `archive` path that is a file (ENOTDIR) is a real
   * failure and must not read as "no archived changes" — that would let a
   * pre-commit lint pass without inspecting anything (#205).
   */
  private async listArchivedChangeIds(root: ResolvedOpenSpecRoot): Promise<string[]> {
    try {
      const entries = await fs.readdir(root.archiveDir, { withFileTypes: true });
      return entries
        .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
        .map((entry) => entry.name)
        .sort();
    } catch (error: any) {
      if (error?.code === 'ENOENT') return [];
      throw error;
    }
  }

  /**
   * Validates that every archived change has all of its tasks completed.
   *
   * An archived change is expected to be finished; an archived change with
   * unchecked tasks is a real integrity problem the normal validate flow never
   * surfaces, because active-change discovery excludes the archive directory
   * (#205). Reuses the same task-progress counting `status`, `list`, and
   * `archive` rely on, so what counts as a task never forks. Changes with no
   * tasks pass (nothing to complete).
   */
  private async runArchivedTaskValidation(
    root: ResolvedOpenSpecRoot,
    opts: { json: boolean; noInteractive?: boolean; findingsScope?: BulkScope }
  ): Promise<void> {
    // List first (may throw on a real archive-read failure), then start the
    // spinner so a thrown error never leaves a spinner spinning.
    const ids = await this.listArchivedChangeIds(root);
    let spinner: Ora | undefined;
    if (!opts.json && isInteractive(opts) && canRenderSpinner()) {
      const { default: ora } = await import('ora');
      spinner = ora('アーカイブ済みの変更を検証中...').start();
    }

    // The archive is append-only and can hold thousands of changes; a single
    // run resolves them all under one constant projectRoot (root.path), so
    // memoize the schema→glob lookup to avoid re-parsing the same schema.yaml
    // once per change. The loop is intentionally sequential: the per-change work
    // is dominated by synchronous schema/config resolution, which a promise pool
    // cannot overlap on Node's single thread — a pool would add complexity for
    // no real gain here.
    const schemaGlobCache: SchemaGlobCache = new Map();
    const results: BulkItemResult[] = [];
    let passed = 0;
    let failed = 0;
    for (const id of ids) {
      const start = Date.now();
      const issues: BulkItemResult['issues'] = [];
      try {
        // The explicit root.path override is load-bearing: an archived change
        // lives one directory deeper (changes/archive/<id>), so the default
        // "../../.." projectRoot derivation would be wrong without it.
        const progress = await getTaskProgressDetailForChange(root.archiveDir, id, root.path, schemaGlobCache);
        // A tasks file that exists but cannot be read must fail loudly, not be
        // silently counted as "no tasks" and pass. Report one issue per file,
        // pathed like every other validate issue (POSIX, root-relative).
        for (const file of progress.unreadable) {
          issues.push({
            level: 'ERROR',
            path: FileSystemUtils.toPosixPath(path.relative(root.path, file)),
            message: 'タスクファイルを読み取れません',
          });
        }
        const incomplete = Math.max(progress.total - progress.completed, 0);
        if (incomplete > 0) {
          issues.push({
            level: 'ERROR',
            path: 'tasks.md',
            message: `${incomplete}件の未完了タスク（${progress.completed}/${progress.total}件完了）`,
          });
        }
      } catch (error: any) {
        issues.push({ level: 'ERROR', path: 'tasks.md', message: error?.message || '不明なエラー' });
      }
      const valid = issues.length === 0;
      if (valid) passed++; else failed++;
      results.push({ id, type: 'change', valid, issues, durationMs: Date.now() - start });
    }

    spinner?.stop();

    const summary = {
      totals: { items: results.length, passed, failed },
      byType: { change: summarizeType(results, 'change') },
    } as const;

    if (opts.findingsScope) {
      this.printFindingsReport({ items: results, summary, root: toRootOutput(root) }, opts.findingsScope, opts.json, root);
      process.exitCode = failed > 0 ? 1 : 0;
      return;
    }

    if (opts.json) {
      const out = { items: results, summary, version: '1.0', root: toRootOutput(root) };
      console.log(JSON.stringify(out, null, 2));
      process.exitCode = failed > 0 ? 1 : 0;
      return;
    }

    if (results.length === 0) {
      console.log('アーカイブ済みの変更はありません。');
      process.exitCode = 0;
      return;
    }

    // Use the same `<type>/<id>` prefix bulk validation prints, so the plain
    // output maps to the JSON `type` ('change') and stays greppable the same way.
    for (const res of results) {
      if (res.valid) {
        console.log(`✓ change/${res.id}`);
      } else {
        console.error(`✗ change/${res.id}`);
        for (const issue of res.issues) {
          const prefix = issue.level === 'ERROR' ? '✗' : issue.level === 'WARNING' ? '⚠' : 'ℹ';
          console.error(`  ${prefix} ${issue.message}`);
        }
      }
    }
    console.log(`合計: ${summary.totals.passed}件成功、${summary.totals.failed}件失敗（全${summary.totals.items}件）`);
    process.exitCode = failed > 0 ? 1 : 0;
  }
}

function summarizeType(results: BulkItemResult[], type: BulkItemType) {
  const filtered = results.filter(r => r.type === type);
  const items = filtered.length;
  const passed = filtered.filter(r => r.valid).length;
  const failed = items - passed;
  return { items, passed, failed };
}

function normalizeConcurrency(value?: string): number | undefined {
  if (!value) return undefined;
  const n = parseInt(value, 10);
  if (Number.isNaN(n) || n <= 0) return undefined;
  return n;
}

function getPlannedId(index: number, changeIds: string[], specIds: string[]): string | undefined {
  const totalChanges = changeIds.length;
  if (index < totalChanges) return changeIds[index];
  const specIndex = index - totalChanges;
  return specIds[specIndex];
}

function getPlannedType(index: number, changeIds: string[], specIds: string[]): ItemType | undefined {
  const totalChanges = changeIds.length;
  if (index < totalChanges) return 'change';
  const specIndex = index - totalChanges;
  if (specIndex >= 0 && specIndex < specIds.length) return 'spec';
  return undefined;
}
