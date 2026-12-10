/**
 * Spec Application Logic
 *
 * Extracted from ArchiveCommand to enable standalone spec application.
 * Applies delta specs from a change to main specs without archiving.
 */

import { promises as fs } from 'fs';
import { randomUUID } from 'crypto';
import path from 'path';
import chalk from 'chalk';
import {
  extractRequirementsSection,
  diffScenarioNames,
  describeScenarioBalance,
  describeUnappliedContent,
  foldRequirementName,
  isUnrecognizedDeltaSection,
  parseDeltaSpec,
  findFrontmatterEnd,
  normalizeRequirementName,
  type RequirementBlock,
  type RequirementsSectionParts,
} from './parsers/requirement-blocks.js';
import { findMainSpecStructureIssues } from './parsers/spec-structure.js';
import { buildCodeFenceMask } from './parsers/code-fence.js';
import { MarkdownParser } from './parsers/markdown-parser.js';
import {
  MIN_PURPOSE_LENGTH,
  PURPOSE_PLACEHOLDER_PREFIX,
  PURPOSE_PLACEHOLDER_SUFFIX,
} from './validation/constants.js';
import { discoverSpecFiles } from '../utils/spec-discovery.js';
import { FileSystemUtils } from '../utils/file-system.js';
import { assertSpecFileWithin } from '../utils/spec-path-containment.js';
import { matchLineEnding } from '../utils/line-endings.js';

// -----------------------------------------------------------------------------
// 型
// -----------------------------------------------------------------------------

export interface SpecUpdate {
  /** Capability id relative to the specs root, forward-slash separated (e.g. "web" or "platform/session-layout"). */
  id: string;
  /** Allowed root for the delta source. */
  sourceRoot: string;
  source: string;
  /** Allowed root for the main-spec target. */
  targetRoot: string;
  target: string;
  exists: boolean;
}

function isLexicallyWithin(allowedDirectory: string, targetPath: string): boolean {
  const relative = path.relative(path.resolve(allowedDirectory), path.resolve(targetPath));
  return (
    relative === '' ||
    (relative !== '..' &&
      !relative.startsWith(`..${path.sep}`) &&
      !path.isAbsolute(relative))
  );
}

function resolveTrustedSpecPath(
  specsRoot: string,
  specPath: string,
  projectRoot?: string
): {
  root: string;
  file: string;
} {
  if (!isLexicallyWithin(specsRoot, specPath)) {
    throw new Error(`パスが許可されたディレクトリ外にあります: ${specPath}`);
  }

  try {
    // Preserve spec.md links that remain inside the overall specs tree.
    assertSpecFileWithin(specsRoot, specPath);
    const root = FileSystemUtils.canonicalizeExistingPath(specsRoot);
    return {
      root,
      // Rebase onto the canonical root so missing targets also work when the
      // project is reached through an OS path alias (for example /var on macOS).
      file: path.join(root, path.relative(path.resolve(specsRoot), path.resolve(specPath))),
    };
  } catch {
    // Direct capability directories may intentionally be monorepo symlinks.
    // Freeze their canonical location as the trust root so later swaps are
    // rejected while a nested spec.md link still cannot escape.
    const root = FileSystemUtils.canonicalizeExistingPath(path.dirname(specPath));
    // An external capability link is deliberate and supported (see
    // assertDiscoveredSpecPath), so it is not refused here. What was wrong is
    // that the write was silent: the CLI reported the in-project path while
    // writing somewhere else entirely, so a link swapped underneath a repo
    // left nothing on screen to notice. Name the real destination instead.
    if (projectRoot && !isLexicallyWithin(FileSystemUtils.canonicalizeExistingPath(projectRoot), root)) {
      process.emitWarning(
        `機能 '${path.basename(path.dirname(specPath))}' はプロジェクト外にリンクしています。書き込み先: ${root}`,
        'OpenSpecExternalSpecWrite'
      );
    }
    const file = path.join(root, path.basename(specPath));
    assertSpecFileWithin(root, file);
    return { root, file };
  }
}

function assertTrustedSpecPath(root: string, specPath: string): void {
  if (FileSystemUtils.canonicalizeExistingPath(root) !== path.resolve(root)) {
    throw new Error(`パスが許可されたディレクトリ外にあります: ${specPath}`);
  }
  assertSpecFileWithin(root, specPath);
}

// -----------------------------------------------------------------------------
// Public API
// -----------------------------------------------------------------------------

/**
 * Find all delta spec files that need to be applied from a change.
 */
export async function findSpecUpdates(changeDir: string, mainSpecsDir: string): Promise<SpecUpdate[]> {
  const updates: SpecUpdate[] = [];
  const changeSpecsDir = path.join(changeDir, 'specs');

  // Discover delta specs recursively so nested layouts like
  // specs/<area>/<capability>/spec.md merge into the same relative path
  // under the main specs directory (#1353)
  const discovered = await discoverSpecFiles(changeSpecsDir);

  for (const { id, specFile } of discovered) {
    const targetFile = path.join(mainSpecsDir, ...id.split('/'), 'spec.md');
    const source = resolveTrustedSpecPath(changeSpecsDir, specFile);
    // Main specs always live at `<project root>/openspec/specs`, so the
    // project root is the grandparent - a linked capability directory may not
    // leave it.
    const target = resolveTrustedSpecPath(
      mainSpecsDir,
      targetFile,
      path.dirname(path.dirname(mainSpecsDir))
    );

    // Check if target exists
    let exists = false;
    try {
      await fs.access(target.file);
      exists = true;
    } catch {
      exists = false;
    }

    updates.push({
      id,
      sourceRoot: source.root,
      source: source.file,
      targetRoot: target.root,
      target: target.file,
      exists,
    });
  }

  return updates;
}

/**
 * Build an updated spec by applying delta operations.
 * Returns the rebuilt content and counts of operations.
 *
 * 固定ルールによる仕様マージは保守段階にある。互換性を維持し、不具合を修正する。
 * マージ機能は追加しない。今後の方針は次を参照。
 * https://github.com/Fission-AI/OpenSpec/issues/2033.
 */
export async function buildUpdatedSpec(
  update: SpecUpdate,
  changeName: string,
  options: { silent?: boolean } = {}
): Promise<{
  rebuilt: string;
  counts: { added: number; modified: number; removed: number; renamed: number };
  warnings: string[];
  /**
   * Every canonical `### Requirement:` block the delta could act on is gone.
   * This is only a *candidate* signal for retirement (#1302): the validator, not
   * this count, decides whether `rebuilt` is actually unwritable - it recognises
   * requirement shapes this parser sweeps into the preamble, so a spec can be
   * blockless here and still validate. See `isRetirableSpec` in archive.ts.
   */
  noRequirementBlocks: boolean;
  /**
   * Every non-blank line of the spec this merge cannot name.
   *
   * Retirement deletes the whole file, so the only safe question is whether the
   * merge can account for all of it. `extractRequirementsSection` splits a spec
   * into five slices, and auditing a subset is how this guard kept failing: for
   * seven rounds it looked for requirement-SHAPED text and was beaten by a new
   * disguise each time, and when it started asking where content landed it
   * still read only the preamble and the tail - so content simply moved into a
   * slice nobody checked, and authored prose sitting inside a removed block's
   * raw was deleted while the report said only "Purpose" was lost.
   *
   * So this accounts for the whole file: the title, the `## Purpose` section,
   * the `## Requirements` header, and, inside each requirement block, the parts
   * that make up a requirement - its header, its statement, and its scenarios'
   * bullets. Every other non-blank line is reported and refuses the retirement.
   *
   * Fails safe in every direction: a line this cannot classify counts as
   * unaccounted, which refuses rather than deletes.
   */
  unaccountedContent: string[];
  /**
   * Authored `## ` sections other than Purpose and Requirements. Retirement
   * deletes the whole file, so callers name these rather than discarding
   * hand-written prose silently.
   */
}> {
  // Collected so silent (JSON) callers can surface them; printed live for
  // human callers at the point they occur.
  const warnings: string[] = [];
  const warn = (message: string): void => {
    warnings.push(message);
    if (!options.silent) {
      console.log(chalk.yellow(`⚠️  警告: ${message}`));
    }
  };
  // Read change spec content (delta-format expected)
  assertTrustedSpecPath(update.sourceRoot, update.source);
  const changeContent = await fs.readFile(update.source, 'utf-8');

  // Parse deltas from the change spec file
  const plan = parseDeltaSpec(changeContent);
  const specName = update.id;

  // A FROM:/TO: line that never formed a pair means the RENAMED section does not
  // say what the author meant. Refuse rather than apply the pairing the reader
  // happened to form: with interleaved lines that pairing renames a requirement
  // the delta never named, under a name written for a different one.
  if (plan.unpairedRenames.length > 0) {
    const first = plan.unpairedRenames[0];
    const missing = first.side === 'FROM' ? 'TO' : 'FROM';
    throw new Error(
      `${specName} の検証に失敗しました: ${first.line} 行目の RENAMED 指定に対応する ${missing} がありません: ` +
        `見出し "### Requirement: ${first.name}"。` +
        `各改名は FROM: 行の直後に対応する TO: 行を記述してください。`
    );
  }

  // 差分セクション外の要件は適用されない。archive は気づける最後の段階なので、
  // validate と同じくここでも案内する。不明な ## ... Requirements 配下は
  // 差分操作の意図があるとみなし、黙って除外せず拒否する（#2195）。
  const misplaced = plan.orphanedRequirements.find((o) => isUnrecognizedDeltaSection(o.section));
  if (misplaced) {
    throw new Error(
      `${specName} の検証に失敗しました。要件 "${misplaced.name}"（${misplaced.line} 行目）は ` +
        `"## ${misplaced.section}" の下にあります。差分セクションではないため適用されません。` +
        `ADDED/MODIFIED/REMOVED/RENAMED Requirements の下へ移してください。`
    );
  }
  for (const orphan of plan.orphanedRequirements) {
    const where = orphan.section
      ? `"## ${orphan.section}" の下`
      : '最初の "## " セクションより前';
    warn(
      `${specName} - 要件 "${orphan.name}"（${orphan.line} 行目）は ${where} にあり、` +
        `差分セクション内ではないため適用されませんでした。` +
        `ADDED/MODIFIED/REMOVED/RENAMED Requirements の下へ移動してください。`
    );
  }

  // Archive carries requirement blocks only; name any other text it leaves behind.
  if (plan.hasFrontmatter) {
    warn(`${specName} - フロントマター（1 行目）は本仕様に反映されず、変更提案に残ります。`);
  }
  for (const lost of plan.unappliedContent) {
    warn(`${specName} - ${describeUnappliedContent(lost)}（${lost.line} 行目）はメイン仕様に引き継がれません。`);
  }

  // Pre-validate duplicates within sections
  const addedNames = new Set<string>();
  for (const add of plan.added) {
    const name = normalizeRequirementName(add.name);
    if (addedNames.has(name)) {
      throw new Error(
        `${specName} の検証に失敗しました - ADDED 内で要件が重複しています: "### Requirement: ${add.name}"`
      );
    }
    addedNames.add(name);
  }
  const modifiedNames = new Set<string>();
  for (const mod of plan.modified) {
    const name = normalizeRequirementName(mod.name);
    if (modifiedNames.has(name)) {
      throw new Error(
        `${specName} の検証に失敗しました - MODIFIED 内で要件が重複しています: "### Requirement: ${mod.name}"`
      );
    }
    modifiedNames.add(name);
  }
  const removedNamesSet = new Set<string>();
  for (const rem of plan.removed) {
    const name = normalizeRequirementName(rem);
    if (removedNamesSet.has(name)) {
      throw new Error(
        `${specName} の検証に失敗しました - REMOVED 内で要件が重複しています: "### Requirement: ${rem}"`
      );
    }
    removedNamesSet.add(name);
  }
  const renamedFromSet = new Set<string>();
  const renamedToSet = new Set<string>();
  for (const { from, to } of plan.renamed) {
    const fromNorm = normalizeRequirementName(from);
    const toNorm = normalizeRequirementName(to);
    if (renamedFromSet.has(fromNorm)) {
      throw new Error(
        `${specName} の検証に失敗しました - RENAMED 内で FROM が重複しています: "### Requirement: ${from}"`
      );
    }
    if (renamedToSet.has(toNorm)) {
      throw new Error(
        `${specName} の検証に失敗しました - RENAMED 内で TO が重複しています: "### Requirement: ${to}"`
      );
    }
    renamedFromSet.add(fromNorm);
    renamedToSet.add(toNorm);
  }

  // Pre-validate cross-section conflicts
  const conflicts: Array<{ name: string; a: string; b: string }> = [];
  for (const n of modifiedNames) {
    if (removedNamesSet.has(n)) conflicts.push({ name: n, a: 'MODIFIED', b: 'REMOVED' });
    if (addedNames.has(n)) conflicts.push({ name: n, a: 'MODIFIED', b: 'ADDED' });
  }
  for (const n of addedNames) {
    if (removedNamesSet.has(n)) conflicts.push({ name: n, a: 'ADDED', b: 'REMOVED' });
  }
  // Renamed interplay: MODIFIED must reference the NEW header, not FROM
  for (const { from, to } of plan.renamed) {
    const fromNorm = normalizeRequirementName(from);
    const toNorm = normalizeRequirementName(to);
    // A REMOVED naming the FROM side contradicts the rename. This used to
    // fail incidentally at apply time (the rename consumed the old header,
    // so REMOVED hit "not found"); now that a missing REMOVED target is a
    // no-op, the conflict must be rejected explicitly. Compared folded, so
    // a case/whitespace variant cannot slip past the guard and degrade
    // into a warned no-op.
    const removedFoldMatch = [...removedNamesSet].find(
      (r) => foldRequirementName(r) === foldRequirementName(fromNorm)
    );
    if (removedFoldMatch !== undefined) {
      throw new Error(
        `${specName} の検証に失敗しました - 要件が複数のセクション（RENAMED と REMOVED）に存在します: "### Requirement: ${from}"` +
          (removedFoldMatch === fromNorm ? '' : `（REMOVED では "${removedFoldMatch}" と記載）`)
      );
    }
    if (modifiedNames.has(fromNorm)) {
      throw new Error(
        `${specName} の検証に失敗しました - 名前変更がある場合、MODIFIED は新しい見出し "### Requirement: ${to}" を参照しなければなりません`
      );
    }
    // Detect ADDED colliding with a RENAMED TO
    if (addedNames.has(toNorm)) {
      throw new Error(
        `${specName} の検証に失敗しました - RENAMED の TO 見出しが ADDED と競合しています: "### Requirement: ${to}"`
      );
    }
  }
  if (conflicts.length > 0) {
    const c = conflicts[0];
    throw new Error(
      `${specName} の検証に失敗しました - 要件が複数のセクション（${c.a} と ${c.b}）に存在します: "### Requirement: ${c.name}"`
    );
  }
  const hasAnyDelta = plan.added.length + plan.modified.length + plan.removed.length + plan.renamed.length > 0;
  if (!hasAnyDelta) {
    throw new Error(
      `${update.id} の delta 解析で操作が見つかりませんでした。` +
        `変更仕様に ADDED/MODIFIED/REMOVED/RENAMED セクションを記述してください。`
    );
  }

  // Load or create base target content
  const deltaPurpose = extractPurposeSection(changeContent);
  let targetContent: string;
  let isNewSpec = false;
  assertTrustedSpecPath(update.targetRoot, update.target);
  try {
    targetContent = await fs.readFile(update.target, 'utf-8');
    // A delta Purpose only seeds a spec that does not exist yet. Say so rather
    // than dropping it silently - the specs instruction tells authors to write
    // one for new capabilities, and the delta file looks identical either way.
    // Only when the spec really does have a different Purpose: claiming it
    // "already has one" would be false when it has none, and saying anything at
    // all is noise when the two bodies match.
    if (deltaPurpose) {
      const existingPurpose = extractPurposeSection(targetContent);
      if (existingPurpose && existingPurpose !== deltaPurpose) {
        warn(
          `${specName} - delta の Purpose を無視しました。${specName} には既に Purpose があります。` +
            `変更するには ${update.target} を直接編集してください。`
        );
      }
    }
  } catch (error) {
    // 読み取れない対象は新しい仕様ではない。ベースラインや対象欠落の検出結果を
    // 作り出さず、呼び出し元へファイルシステムエラーをそのまま返す。
    const code = (error as NodeJS.ErrnoException)?.code;
    if (code !== 'ENOENT' && code !== 'ENOTDIR') throw error;
    // Target spec does not exist; MODIFIED and RENAMED are not allowed for new specs
    // REMOVED will be ignored with a warning since there's nothing to remove
    if (plan.modified.length > 0 || plan.renamed.length > 0) {
      throw new Error(
        `${specName}: 対象仕様が存在しません。新しい仕様で使用できるのは ADDED 要件だけです。MODIFIED と RENAMED の操作には既存の仕様が必要です。`
      );
    }
    // Warn about REMOVED requirements being ignored for new specs
    if (plan.removed.length > 0) {
      warn(
        `${specName} - 新しい仕様では削除対象がないため、REMOVED 要件 ${plan.removed.length} 件を無視しました。`
      );
    }
    isNewSpec = true;
    targetContent = buildSpecSkeleton(specName, changeName, deltaPurpose);
    const overview = deltaPurpose ? readableOverview(targetContent, specName) : null;
    if (deltaPurpose && !overview) {
      // Keep the placeholder rather than turning this into a failure: these
      // deltas archived cleanly before the Purpose carry-over existed.
      targetContent = buildSpecSkeleton(specName, changeName);
      warn(
        `${specName} - delta の Purpose を無視しました（新しい仕様が読めなくなるため）。代わりに Purpose のプレースホルダーを書き込みました。`
      );
    } else if (overview && overview.length < MIN_PURPOSE_LENGTH) {
      // The placeholder always cleared this threshold, so a carried Purpose is
      // the first way archive can leave a spec that `validate --strict` fails.
      // Measured on the parsed overview, which is what the validator reads.
      warn(
        `${specName} - 引き継いだ Purpose は ${MIN_PURPOSE_LENGTH} 文字未満です。` +
          `openspec validate --strict では短すぎると報告されます。`
      );
    }
  }

  const structureIssues = findMainSpecStructureIssues(targetContent);
  if (structureIssues.length > 0) {
    const details = structureIssues
      .map(issue => `line ${issue.line}: ${issue.message}`)
      .join('\n');
    throw new Error(
      `${specName}: 対象仕様の構造が無効です。修正するまで更新できません:\n${details}`
    );
  }

  // Extract requirements section and build name->block map
  const parts = extractRequirementsSection(targetContent);
  const nameToBlock = new Map<string, RequirementBlock>();
  for (const block of parts.bodyBlocks) {
    nameToBlock.set(normalizeRequirementName(block.name), block);
  }
  // 内容消失の原因を追跡できるよう、変更元ブロックは変更しない。
  // 名前変更で検索キーが変わるため、並列リストには位置を示すキーだけを保持する。
  const orderedKeys = parts.bodyBlocks.map((block) => normalizeRequirementName(block.name));

  // Apply operations in order: RENAMED → REMOVED → MODIFIED → ADDED
  // RENAMED
  let renamedApplied = 0;
  for (const r of plan.renamed) {
    const from = normalizeRequirementName(r.from);
    const to = normalizeRequirementName(r.to);
    if (!nameToBlock.has(from)) {
      // Source gone but target present means the rename was already synced
      // to the baseline (early-sync pattern) — re-applying it is a no-op,
      // not a failure. Only a missing source AND target is a genuine error.
      if (nameToBlock.has(to)) {
        // Unless a case/whitespace variant of the source still exists (and is
        // not the target itself, as in a case-only rename): that is a typo'd
        // header, not an early-synced rename — same guard REMOVED applies.
        const nearMiss = [...nameToBlock.keys()].find(
          (k) => k !== to && foldRequirementName(k) === foldRequirementName(from)
        );
        if (nearMiss !== undefined) {
          throw new Error(
            `${specName} の RENAMED に失敗しました: "### Requirement: ${r.from}" - 変更元が見つかりませんが、"### Requirement: ${nameToBlock.get(nearMiss)!.name}" が存在します。見出しを完全に一致させてください`
          );
        }
        continue;
      }
      throw new Error(`${specName} の RENAMED に失敗しました: "### Requirement: ${r.from}" - 変更元が見つかりません`);
    }
    if (nameToBlock.has(to)) {
      throw new Error(`${specName} の RENAMED に失敗しました: "### Requirement: ${r.to}" - 変更先が既に存在します`);
    }
    // A target that differs from another requirement only in case or interior
    // whitespace would leave two copies of one requirement. The source itself
    // is exempt, so a case-only rename of a requirement stays allowed.
    const targetNearMiss = [...nameToBlock.keys()].find(
      (k) => k !== from && foldRequirementName(k) === foldRequirementName(to)
    );
    if (targetNearMiss !== undefined) {
      throw new Error(
        `${specName} の RENAMED に失敗しました: "### Requirement: ${r.to}" - 大文字・小文字または空白のみが異なる "### Requirement: ${nameToBlock.get(targetNearMiss)!.name}" が既に存在します。区別できる名前を選んでください`
      );
    }
    const block = nameToBlock.get(from)!;
    const newHeader = `### Requirement: ${to}`;
    const rawLines = block.raw.split('\n');
    rawLines[0] = newHeader;
    const renamedBlock: RequirementBlock = {
      headerLine: newHeader,
      name: to,
      raw: rawLines.join('\n'),
    };
    nameToBlock.delete(from);
    nameToBlock.set(to, renamedBlock);
    // Mapでdelete後にsetすると、名前変更したブロックが挿入順の末尾へ移動する。
    // 代わりに元の位置のキーを更新する。連続した名前変更でも同じ位置を更新する。
    const orderIndex = orderedKeys.indexOf(from);
    if (orderIndex >= 0) {
      orderedKeys[orderIndex] = to;
    }
    renamedApplied++;
  }

  // REMOVED
  let removedApplied = 0;
  for (const name of plan.removed) {
    const key = normalizeRequirementName(name);
    if (!nameToBlock.has(key)) {
      // Requirement gone from the baseline means the removal was already
      // synced (early-sync pattern) — re-applying it is a no-op, not a
      // failure. One signal does separate that from a mistyped header: a
      // requirement that differs only in case or interior whitespace still
      // being present. That is a typo, and stays a hard abort.
      // For new specs the skip was already warned about above.
      if (!isNewSpec) {
        const nearMiss = [...nameToBlock.keys()].find((k) => foldRequirementName(k) === foldRequirementName(key));
        if (nearMiss !== undefined) {
          throw new Error(
            `${specName} の REMOVED に失敗しました: "### Requirement: ${name}" - 見つかりませんが、"### Requirement: ${nameToBlock.get(nearMiss)!.name}" が存在します。見出しを完全に一致させてください`
          );
        }
        warn(
          `${specName} - REMOVED 要件 "${name}" は現在の仕様にありません。既に削除済みとして扱います。`
        );
      }
      continue;
    }
    nameToBlock.delete(key);
    removedApplied++;
  }

  // MODIFIED
  let modifiedApplied = 0;
  for (const mod of plan.modified) {
    const key = normalizeRequirementName(mod.name);
    const currentBlock = nameToBlock.get(key);
    if (!currentBlock) {
      throw new Error(`${specName} の MODIFIED に失敗しました: "### Requirement: ${mod.name}" - 見つかりません`);
    }
    // Replace block with provided raw (ensure header line matches key)
    const modHeaderMatch = mod.raw.split('\n')[0].match(/^###\s*Requirement:\s*(.+)\s*$/i);
    if (!modHeaderMatch || normalizeRequirementName(modHeaderMatch[1]) !== key) {
      throw new Error(
        `${specName} の MODIFIED に失敗しました: "### Requirement: ${mod.name}" - 内容内の見出しが一致しません`
      );
    }
    const scenarioDiff = diffScenarioNames(currentBlock, mod);
    if (scenarioDiff.missing.length > 0) {
      throw new Error(
        `${specName} の MODIFIED に失敗しました: "### Requirement: ${mod.name}" - 現在の仕様にあり、変更後のブロックにないシナリオがあります: ${scenarioDiff.missing.map(name => `"${name}"`).join(', ')}。${describeScenarioBalance(scenarioDiff)}シナリオの欠落を防ぐため、アーカイブ前に変更仕様を更新してください。`
      );
    }
    // Identical content means the modification was already synced to the
    // baseline (early-sync pattern) — count only real replacements, so a
    // fully synced change still takes the "already in sync" write skip
    // instead of churning normalization differences into the file.
    if (normalizeBlockRaw(currentBlock.raw) !== normalizeBlockRaw(mod.raw)) {
      modifiedApplied++;
    }
    nameToBlock.set(key, mod);
  }

  // ADDED
  let addedApplied = 0;
  for (const add of plan.added) {
    const key = normalizeRequirementName(add.name);
    const existing = nameToBlock.get(key);
    if (existing) {
      // Identical content means the requirement was already synced to the
      // baseline (early-sync pattern) — re-applying it is a no-op, not a
      // conflict. Only differing content is a genuine collision.
      if (normalizeBlockRaw(existing.raw) === normalizeBlockRaw(add.raw)) {
        continue;
      }
      throw new Error(`${specName} の ADDED に失敗しました: "### Requirement: ${add.name}" - 既に存在します`);
    }
    // A name that differs from an existing requirement only in case or
    // interior whitespace is that requirement written again: adding it would
    // leave two contradicting copies in the spec. Like the exact check above,
    // this compares against the spec as it stands after the earlier operations,
    // so a variant of a requirement this delta removed or renamed away is fine.
    const nearMiss = [...nameToBlock.keys()].find((k) => foldRequirementName(k) === foldRequirementName(key));
    if (nearMiss !== undefined) {
      throw new Error(
        `${specName} の ADDED に失敗しました: "### Requirement: ${add.name}" - 大文字・小文字または空白のみが異なる "### Requirement: ${nameToBlock.get(nearMiss)!.name}" が既に存在します。変更する場合はその見出しを正確に指定して MODIFIED を使用するか、区別できる名前を選んでください`
      );
    }
    nameToBlock.set(key, add);
    addedApplied++;
  }

  // Duplicates within resulting map are implicitly prevented by key uniqueness.

  // Recompose requirements section preserving original ordering where possible
  const keptOrder: RequirementBlock[] = [];
  const seen = new Set<string>();
  for (let index = 0; index < parts.bodyBlocks.length; index++) {
    const block = parts.bodyBlocks[index];
    const key = orderedKeys[index];
    const replacement = nameToBlock.get(key);
    if (replacement) {
      keptOrder.push(replacement);
      seen.add(key);
    }
    // A block's raw runs to the next header the parser RECOGNISES, so a note
    // under an unrecognized heading can be absorbed into the requirement.
    // Warn only when the replacement from this same original block drops the
    // full absorbed suffix. RENAMED carries the original raw content under a
    // new map key, and MODIFIED may repeat the suffix deliberately; neither is
    // data loss.
    const replacementFromOriginal = replacement;
    if (replacementFromOriginal !== block) {
      const foreign = firstForeignTail(block.raw);
      const replacementRaw = replacementFromOriginal?.raw;
      const normalizedForeign = foreign ? normalizeBlockRaw(foreign.raw) : '';
      const keepsForeignTail =
        foreign !== undefined &&
        replacementRaw !== undefined &&
        countOccurrences(normalizeBlockRaw(replacementRaw), normalizedForeign) >=
          countOccurrences(normalizeBlockRaw(block.raw), normalizedForeign);
      if (foreign && !keepsForeignTail) {
        warn(
          `${specName} - "${foreign.heading}" は要件 "${block.name}" の内部にあるため、要件とともに扱われます。` +
            '保持するには、独立した要件の配下または `## Requirements` より前へ移動してください。'
        );
      }
    }
  }
  // Append any newly added that were not in original order
  for (const [key, block] of nameToBlock.entries()) {
    if (!seen.has(key)) {
      keptOrder.push(block);
    }
  }

  const reqBody = [parts.preamble && parts.preamble.trim() ? parts.preamble.trimEnd() : '']
    .filter(Boolean)
    .concat(keptOrder.map((b) => b.raw))
    .join('\n\n')
    .trimEnd();

  // The blank lines surrounding `## Requirements` belong to no slice: `before`
  // and `after` carry at most one trailing/leading '\n' by construction, and
  // the body is trimEnd()ed. Joining the slices with a bare '\n' therefore
  // glued the heading to the Purpose paragraph and the first requirement, so
  // every archive rewrote a well-formatted spec into that shape. Separate
  // non-empty slices with one blank line instead.
  const rebuilt =
    collapseBlankRunsOutsideFences(
      [parts.before.trimEnd(), parts.headerLine, reqBody, parts.after.trim()]
        .filter((s) => s !== '')
        .join('\n\n')
    ).trimEnd() + '\n';

  return {
    rebuilt,
    counts: {
      added: addedApplied,
      modified: modifiedApplied,
      removed: removedApplied,
      renamed: renamedApplied,
    },
    warnings,
    noRequirementBlocks: keptOrder.length === 0,
    // Read off the ORIGINAL requirements section, not the rebuilt one. Anything
    // after the last `### Requirement:` header belongs to that block's raw and
    // is discarded with it, so a rebuilt-body scan only ever sees headings above
    // the first requirement - it would veto `### Notes` written before the
    // requirements and miss the identical heading written after them.
    unaccountedContent: contentTheMergeCannotName(parts),
  };
}

/**
 * The suffix of a requirement block that begins with content the requirement
 * parser did not recognize as a boundary: a `#`, `##`, or `###` heading after
 * the block's own header.
 *
 * `####` is excluded: a requirement's `#### Scenario:` headings are its own.
 * Fenced lines are skipped, so a heading inside an example does not count.
 *
 * Approximate on purpose, and only ever used to WARN. A `#` line inside a
 * scenario looks the same as a note written below the requirement, and no
 * line-based rule separates them; a wrong warning costs a line of output, while
 * acting on a wrong answer would rewrite the spec.
 */
function firstForeignTail(raw: string): { heading: string; raw: string } | undefined {
  const lines = raw.replace(/\r\n?/g, '\n').split('\n');
  const fenceMask = buildCodeFenceMask(lines);
  for (let index = 1; index < lines.length; index++) {
    if (fenceMask[index]) continue;
    if (/^ {0,3}#{1,3}(?:[ \t]|$)/.test(lines[index])) {
      return {
        heading: lines[index].trim(),
        raw: lines.slice(index).join('\n').trimEnd(),
      };
    }
  }
  return undefined;
}

/**
 * 本文の開始列。タブは4列単位のタブ位置まで展開する。
 * prefix は本文の前にある字下げ、または箇条書き記号までを含む接頭辞。
 */
function contentColumn(prefix: string): number {
  let column = 0;
  for (const char of prefix) column += char === '\t' ? 4 - (column % 4) : 1;
  return column;
}

/**
 * CommonMark の種別 1〜6 にあたる HTML ブロックの開始行。
 * `<script>`、`<pre>`、`<style>`、`<textarea>`、コメント、処理命令、宣言、
 * CDATA セクション、または `<div>` や `<details>` などのブロック要素のタグ。
 */
const OPENS_HTML_BLOCK =
  /^<(?:(?:script|pre|style|textarea)(?:[ \t>]|$)|!--|\?|![a-z]|!\[CDATA\[|\/?(?:address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul)(?:[ \t>]|\/>|$))/i;

/** 完全な開始タグまたは終了タグだけの行。CommonMark の種別 7 の HTML ブロック。 */
const HTML_TAG_ALONE =
  /^(?:<[A-Za-z][A-Za-z0-9-]*(?:\s+[A-Za-z_:][\w.:-]*(?:\s*=\s*(?:[^\s"'=<>`]+|'[^']*'|"[^"]*"))?)*\s*\/?>|<\/[A-Za-z][A-Za-z0-9-]*\s*>)\s*$/;

/**
 * 監査で報告すべき生の HTML の可能性を判定する。タグだけの行は、
 * 直前の段落が続いている場合を除き、独立したブロックになる。誤って削除しないよう、
 * 位置にかかわらず報告対象とする。それ以外で `<` で始まる行は、
 * `<args> are passed on` のように本文として扱う（#2211）。
 */
function mayBeRawHtml(line: string): boolean {
  const text = line.trim();
  return OPENS_HTML_BLOCK.test(text) || HTML_TAG_ALONE.test(text);
}

/**
 * 引用、水平線、箇条書き、表、HTML など、独立したブロックを開始する行。
 * 段落を中断するため、箇条書きの継続として削除せず監査で報告する。
 * 見出しは字下げにかかわらず拒否するため別途確認する。
 */
function interruptsParagraph(line: string): boolean {
  return (
    /^ {0,3}(?:>|(?:[-*_][ \t]*){3,}$|(?:[-*+]|\d{1,9}[.)])(?:[ \t]|$)|\|)/.test(line) ||
    (/^ {0,3}</.test(line) && mayBeRawHtml(line))
  );
}

/**
 * CommonMark の箇条書き項目。字下げ、記号、後続の空白を捕捉し、本文の開始列を測る。
 * - と * に加え + も認識する。+ を除外するとシナリオの内容を未処理と誤認し、
 * 機能を廃止できなくなる。番号付き記号は CommonMark と同じ9桁を上限とし、
 * interruptsParagraph と判定をそろえる。記号の後に本文がない項目も認識する。
 */
const LIST_ITEM = /^(\s*(?:[-*+]|\d{1,9}[.)])\s+)/;

/**
 * 先頭の空白を最大 columns 列分除き、項目内での構造を判定する。
 * 100. Step の下の ## Retention など、ファイル先頭基準では見逃す見出しも認識する。
 * 境界をまたぐタブは全体を除くため、構造として検出し廃止を拒否する側に判定される。
 */
function dropIndent(line: string, columns: number): string {
  let column = 0;
  let index = 0;
  while (index < line.length && column < columns) {
    const char = line[index];
    if (char === ' ') column += 1;
    else if (char === '\t') column += 4 - (column % 4);
    else break;
    index++;
  }
  return line.slice(index);
}

/** ATX または HTML 形式の見出しかを判定する。 */
function isHeadingLine(line: string): boolean {
  return /^ {0,3}#{1,6}(?:[ \t]|$)/.test(line) || /^\s*<h[1-6]\b/i.test(line);
}

/**
 * The non-blank lines of a spec that are not part of what a retirement is able
 * to name: the title, the `## Purpose` section, the `## Requirements` header,
 * and each requirement block's own header, statement and scenario bullets.
 *
 * Deliberately whole-file. Auditing a subset of the slices is what let authored
 * prose inside a removed block, and content above the requirements section, be
 * deleted unmentioned.
 */
function contentTheMergeCannotName(parts: RequirementsSectionParts): string[] {
  const leftovers: string[] = [];

  // Above the requirements section: the title and the Purpose section are
  // expected; anything else is authored content the deletion would take.
  const beforeLines = parts.before.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n');
  const beforeMask = buildCodeFenceMask(beforeLines);
  let inPurpose = false;
  let titleSeen = false;
  let previousLine = '';
  for (let index = 0; index < beforeLines.length; index++) {
    const line = beforeLines[index];
    if (!line.trim()) {
      previousLine = '';
      continue;
    }
    if (!beforeMask[index]) {
      const section = line.match(/^ {0,3}##\s+(.+?)\s*$/);
      if (section) {
        inPurpose = /^purpose$/i.test(section[1].trim());
        if (!inPurpose) leftovers.push(line.trim());
        previousLine = line;
        continue;
      }
      // `##` is not the only way to open a section. A setext underline turns
      // the line above it into a heading, and raw HTML says so outright - a
      // reader sees a sibling of `## Purpose`, not more of its body. Treating
      // everything up to the next ATX `##` as Purpose swallowed those whole and
      // deleted them, reported as nothing but "Purpose".
      const setext = inPurpose && previousLine.trim() && /^ {0,3}(=+|-+)\s*$/.test(line);
      const htmlHeading = /^ {0,3}<h[1-6]\b/i.test(line);
      if (setext || htmlHeading) {
        leftovers.push((setext ? previousLine : line).trim());
        inPurpose = false;
        previousLine = line;
        continue;
      }
      if (/^ {0,3}#\s+.+$/.test(line)) {
        if (!titleSeen && !inPurpose) {
          titleSeen = true;
        } else {
          leftovers.push(line.trim());
          inPurpose = false;
        }
        previousLine = line;
        continue;
      }
    }
    previousLine = line;
    if (inPurpose) continue;
    leftovers.push(line.trim());
  }

  // Between the header and the first requirement, and past the section's end.
  for (const slice of [parts.preamble, parts.after]) {
    for (const line of slice.split('\n')) {
      if (line.trim()) leftovers.push(line.trim());
    }
  }

  // Inside each requirement block, everything the block parser did not treat as
  // a new header rides along in `raw` - tables, fences, comments, prose written
  // below the scenarios. Only a requirement's own parts are expected here.
  for (const block of parts.bodyBlocks) {
    const foreignTail = firstForeignTail(block.raw);
    if (foreignTail) leftovers.push(foreignTail.heading);

    const lines = block.raw.replace(/\r\n?/g, '\n').split('\n');
    const mask = buildCodeFenceMask(lines);
    let seenScenario = false;
    // A scenario's bullets run unbroken beneath its header. A blank line after
    // them ends the scenario, so bullets written past that point are a note the
    // author added, not part of the scenario - and deleting the file would take
    // them. Treating every bullet as a scenario's own is what let an
    // operational note below the last scenario be deleted unmentioned.
    let inScenarioBullets = false;
    let bulletsSeen = false;
    // 前の行が開始・継続した項目の本文開始列。項目外なら null。
    // この列まで字下げされた行を継続として扱う (#1780)。
    // 空行でリセットし、シナリオの下に書かれた独立した注記は保護する。
    let listContentIndent: number | null = null;
    // 箇条書きの段落が継続中か。字下げのない折り返し行も認識する。
    // 空行、フェンス、見出し、独立したブロックで閉じる。
    let paragraphOpen = false;
    for (let index = 0; index < lines.length; index++) {
      const line = lines[index];
      if (!line.trim()) {
        // Only a blank that follows actual bullets closes the run, so a blank
        // between a scenario header and its first bullet is not a boundary.
        if (bulletsSeen) inScenarioBullets = false;
        listContentIndent = null;
        paragraphOpen = false;
        continue;
      }
      if (index === 0) continue; // the `### Requirement:` header itself
      const indent = contentColumn(/^[ \t]*/.exec(line)![0]);
      // 本文開始列まで字下げされていれば、入れ子のリスト・表・引用も項目内とみなす。
      const insideItem = listContentIndent !== null && indent >= listContentIndent;
      // 以下は項目内の相対位置で判定する。幅の広い番号付き記号でも、
      // 項目内の見出しやブロック開始を見逃さない。
      const withinItem = insideItem ? dropIndent(line, listContentIndent!) : line;
      // シナリオ内の途切れていない箇条書きでは、字下げのない折り返しも
      // 直前の段落の継続として扱う。それ以外では字下げを必須とし、独立した注記を保護する。
      const lazilyContinuesBullet =
        paragraphOpen && inScenarioBullets && !interruptsParagraph(withinItem);
      // 見出しは字下げによらず継続に含めない。ATX は firstForeignTail、
      // HTML は before の走査で検出する。箇条書きの下に置いても監査を通過させない。
      const continuesListItem = (insideItem || lazilyContinuesBullet) && !isHeadingLine(withinItem);
      // Fenced lines render as a code block inside the requirement, so they are
      // its own content however they are spelled - a `### Requirement:` in an
      // example is not a heading to any reader. Flagging them made a spec that
      // merely documents a command unretirable.
      if (mask[index]) {
        // 本文開始列より左で始まるフェンスは項目を閉じる。
        // フェンスは位置によらず段落を閉じ、後続を字下げなしの継続として扱わない。
        if (!insideItem) listContentIndent = null;
        paragraphOpen = false;
        continue;
      }
      // Setext の下線は直前の行を見出しにするため、継続判定より先に確認する。
      // 箇条書き内へ字下げしても見出しを吸収しない。
      if (
        index > 1 &&
        /^ {0,3}(?:=+|-+)\s*$/.test(withinItem) &&
        lines[index - 1].trim()
      ) {
        leftovers.push(lines[index - 1].trim());
        listContentIndent = null;
        paragraphOpen = false;
        continue;
      }
      // 空行を挟まず本文開始列まで字下げされた行は直前の項目に属する。
      // 項目が処理済みならこの行も処理済み、未処理なら項目自体が報告済みとなる。
      if (continuesListItem) {
        // 入れ子のリストや引用は項目内でも段落を閉じるため、
        // 後続の字下げのない行をその段落の継続として扱わない。
        paragraphOpen = !interruptsParagraph(withinItem);
        continue;
      }
      // それ以外の行は項目を閉じる。箇条書きなら次の項目を開始し、
      // 記号自身の字下げと幅から本文開始列を計算する。
      const bullet = line.match(LIST_ITEM);
      listContentIndent = bullet ? contentColumn(bullet[1]) : null;
      paragraphOpen = bullet !== null;
      if (/^ {0,3}####\s+Scenario:/i.test(line)) {
        seenScenario = true;
        inScenarioBullets = true;
        bulletsSeen = false;
        continue;
      }
      if (bullet) {
        if (inScenarioBullets) {
          bulletsSeen = true;
          continue;
        }
        // A bullet outside a scenario. Before the first scenario it is part of
        // the requirement statement; after one it is the author's own note.
        if (!seenScenario) continue;
        leftovers.push(line.trim());
        continue;
      }
      // Free prose above the first scenario is the requirement statement.
      if (!seenScenario && !/^\s*\|/.test(line) && !mayBeRawHtml(line)) continue;
      leftovers.push(line.trim());
    }
  }

  return [...new Set(leftovers)];
}

/**
 * フェンス付きコードブロックの外側だけで、連続する空行を1行にまとめる。
 * 文書の断片の境界を整える際、コード例の空白をアーカイブのたびに変更しないようにする。
 * 他の構造解析と同じ buildCodeFenceMask を使う。空白文字を含む行は従来どおり対象外。
 */
function collapseBlankRunsOutsideFences(content: string): string {
  const lines = content.split('\n');
  const mask = buildCodeFenceMask(lines);
  const kept: string[] = [];
  let blankRun = 0;
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    if (mask[index]) {
      blankRun = 0;
      kept.push(line);
      continue;
    }
    if (line === '') {
      blankRun++;
      if (blankRun > 1) continue;
      kept.push(line);
      continue;
    }
    blankRun = 0;
    kept.push(line);
  }
  return kept.join('\n');
}

function normalizeBlockRaw(raw: string): string {
  return raw.replace(/\r\n?/g, '\n').trim();
}

/** Count non-overlapping copies so one retained duplicate cannot mask another copy's loss. */
function countOccurrences(haystack: string, needle: string): number {
  if (!needle) return 0;
  let count = 0;
  let start = 0;
  while ((start = haystack.indexOf(needle, start)) !== -1) {
    count++;
    start += needle.length;
  }
  return count;
}

/**
 * Retire a capability whose last requirement a delta removed: delete its main
 * spec and prune any directories the deletion leaves empty. Returns false when
 * there was nothing to delete.
 *
 * Gated by the caller on the change's `retire_capabilities` marker, so the one
 * archive action that removes a file from `openspec/specs/` is always something
 * the author asked for rather than something inferred from a delta's shape. The
 * file is recoverable from git, which the report names; applying REMOVED already
 * deletes requirement content from a main spec, so deleting the spec once
 * nothing is left is the same operation carried to its end rather than a new
 * kind of act.
 *
 * Only the generated `spec.md` is removed - a directory holding anything else (a
 * nested capability, a hand-kept note) is left in place.
 *
 * The target must resolve inside the selected specs root. A capability-directory
 * symlink must not turn a retirement marker into authorization to delete an
 * unrelated external file. A symlinked `spec.md` itself is safe: unlink removes
 * the link and leaves its target alone.
 *
 * Directory pruning IS bounded, by REAL paths rather than string prefixes:
 * `path.resolve` collapses `..` but does not resolve symlinks, and `readdir` and
 * `rmdir` both follow them, so a symlinked capability directory would otherwise
 * let the walk delete directories outside the specs root entirely.
 */
export async function retireSpec(
  update: SpecUpdate,
  mainSpecsDir: string,
  options: {
    silent?: boolean;
    displayPath?: string;
    beforeMutate?: () => Promise<void>;
    verifyDisplaced?: (displacedPath: string) => Promise<void>;
    deferDelete?: boolean;
  } = {}
): Promise<{ retired: boolean; resolvedPath?: string; displacedPath?: string }> {
  if (options.deferDelete && options.verifyDisplaced === undefined) {
    throw new Error('遅延削除を行うには、退避したファイルの検証が必要です。');
  }
  // Resolved before the unlink, while the link still exists, so the report can
  // name the file that actually goes when a symlink points out of the tree.
  // A symlinked `spec.md` is excluded: `realpath` would follow it, but `unlink`
  // removes the link and leaves the target alone, so naming the target would
  // claim a file was deleted that is still there.
  let realSource: string | undefined;
  try {
    const link = await fs.lstat(update.target);
    realSource = link.isSymbolicLink() ? undefined : await fs.realpath(update.target);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return { retired: false };
    throw new Error(
      `機能 '${update.id}' を廃止できません: 削除前に ${update.target} を検証できませんでした` +
        `（${error instanceof Error ? error.message : String(error)}）。`
    );
  }

  if (realSource !== undefined) {
    let inside: boolean;
    try {
      inside = await isInsideRealDir(realSource, mainSpecsDir);
    } catch (error) {
      throw new Error(
        `機能 '${update.id}' を廃止できません: ${update.target} が ${mainSpecsDir} 内にあることを検証できませんでした` +
          `（${error instanceof Error ? error.message : String(error)}）。`
      );
    }
    if (!inside) {
      throw new Error(
        `機能 '${update.id}' を廃止できません: ${update.target} は ${mainSpecsDir} の外部へ解決されます。` +
          `外部ファイルを手動で削除するか、シンボリックリンクを置き換えてから再実行してください。`
      );
    }
  }

  let displacedPath: string | undefined;
  try {
    await options.beforeMutate?.();
    if (options.verifyDisplaced) {
      const displaced = `${update.target}.openspec-retire-${randomUUID()}`;
      displacedPath = displaced;
      await fs.rename(update.target, displaced);
      try {
        await options.verifyDisplaced(displaced);
        try {
          await fs.lstat(update.target);
          throw new Error(
            `アーカイブが廃止処理中に ${update.target} へ別のファイルが作成されました。`
          );
        } catch (targetError) {
          if ((targetError as NodeJS.ErrnoException).code !== 'ENOENT') throw targetError;
        }
        if (!options.deferDelete) await fs.unlink(displaced);
      } catch (error) {
        try {
          await fs.lstat(update.target);
          throw new Error(
            `${error instanceof Error ? error.message : String(error)} ` +
              `現在 ${update.target} には別のファイルがあります。退避した仕様は ${displaced} に保持されています。`
          );
        } catch (targetError) {
          if ((targetError as NodeJS.ErrnoException).code !== 'ENOENT') throw targetError;
        }
        await fs.rename(displaced, update.target);
        throw error;
      }
    } else {
      await fs.unlink(update.target);
    }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return { retired: false };
    // A bare errno here reads as an internal failure; say what was being
    // attempted so the message is actionable on its own.
    throw new Error(
      `機能 '${update.id}' を廃止できません: ${update.target} の削除に失敗しました` +
        `（${(error as Error).message}）。手動で削除してからアーカイブを再実行してください。`
    );
  }

  if (!options.deferDelete) {
    await pruneEmptyDirs(path.dirname(update.target), mainSpecsDir);
  }

  const nominal = options.displayPath ?? `openspec/specs/${update.id}/spec.md`;
  if (!options.silent) {
    console.log(`${nominal} を廃止します: すべての要件が削除されました。`);
  }
  // `resolvedPath` is always the file that was actually unlinked - callers need
  // it to report a path git will accept, since the nominal one is built from
  // the capability id and can differ in case, or point through a symlink.
  return {
    retired: true,
    ...(realSource ? { resolvedPath: realSource } : {}),
    ...(options.deferDelete && displacedPath ? { displacedPath } : {}),
  };
}

export async function finalizeRetiredSpec(
  target: string,
  displacedPath: string,
  mainSpecsDir: string
): Promise<void> {
  await fs.unlink(displacedPath);
  await pruneEmptyDirs(path.dirname(target), mainSpecsDir);
}

/** Whether `realPath` (already canonical) sits under the real `dir`. */
async function isInsideRealDir(realPath: string, dir: string): Promise<boolean> {
  const realDir = await fs.realpath(dir);
  return realPath.startsWith(realDir + path.sep);
}

/**
 * Remove now-empty directories from `startDir` upward, never leaving the real
 * `boundaryDir` and never removing that directory itself.
 *
 * The boundary is a parameter rather than the specs root directly so the walk's
 * containment is stated at the call site, where the root it must not escape is
 * the thing being reasoned about.
 *
 * The guard re-runs every iteration, so stepping to the LEXICAL parent is safe:
 * a parent that is not the real one is simply re-resolved and rejected. Errors
 * are swallowed and end the walk - ENOTEMPTY and ENOENT are correct outcomes (a
 * file arriving mid-walk must win), and a permissions failure leaves an empty
 * directory behind, which the next successful archive clears.
 *
 * Not race-free: an attacker who can swap an ancestor between the check and the
 * `rmdir` could get an empty directory outside the root removed. Closing that
 * needs fd-relative syscalls Node does not expose, and it requires local write
 * access to `openspec/specs` during an archive.
 */
export async function pruneEmptyDirs(startDir: string, boundaryDir: string): Promise<void> {
  let boundary: string;
  try {
    boundary = await fs.realpath(boundaryDir);
  } catch {
    return;
  }

  let dir = startDir;
  for (;;) {
    let realDir: string;
    try {
      // lstat first: rmdir on a symlink fails anyway, but resolving one would
      // walk us out of the tree, and the parent we then step to would be wrong.
      const link = await fs.lstat(dir);
      if (link.isSymbolicLink()) return;
      realDir = await fs.realpath(dir);
    } catch {
      return;
    }

    // Strictly inside the real boundary - the boundary itself is never pruned.
    if (realDir === boundary || !realDir.startsWith(boundary + path.sep)) return;

    try {
      const entries = await fs.readdir(dir);
      if (entries.length > 0) return;
      await fs.rmdir(dir);
    } catch {
      return;
    }

    dir = path.dirname(dir);
  }
}

/**
 * Write an updated spec to disk.
 */
export async function writeUpdatedSpec(
  update: SpecUpdate,
  rebuilt: string,
  counts: { added: number; modified: number; removed: number; renamed: number },
  options: {
    silent?: boolean;
    displayPath?: string;
    beforeMutate?: () => Promise<void>;
  } = {}
): Promise<void> {
  assertTrustedSpecPath(update.targetRoot, update.target);
  // Pin what the assertion just checked. A capability's spec.md may be a link
  // to the file the project keeps elsewhere, so the write follows a link by
  // design - and resolving it once, here, is what keeps that from becoming a
  // redirect: a link repointed after this line, including from inside
  // `beforeMutate`, cannot send the write to a file nothing verified. The
  // bytes still land in the same place a path-based write would have put them,
  // which keeps the in-place semantics below intact.
  const verifiedTarget = FileSystemUtils.canonicalizeExistingPath(update.target);

  // Create target directory if needed
  const targetDir = path.dirname(update.target);
  await fs.mkdir(targetDir, { recursive: true });

  // The parsers normalize CRLF to LF on read, so `rebuilt` is always LF. Write
  // it back with the convention the file already used, or a Windows checkout
  // (core.autocrlf=true) sees every line of the spec change when one
  // requirement moved. A spec that does not exist yet stays LF.
  // Only a missing file means "no convention to match". Swallowing every error
  // would read an existing but unreadable spec as absent and rewrite it as LF.
  const previous = await fs.readFile(verifiedTarget, 'utf-8').catch((error) => {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw error;
  });
  const toWrite = previous === undefined ? rebuilt : matchLineEnding(rebuilt, previous);

  await options.beforeMutate?.();
  // `beforeMutate` awaits arbitrary work, so it is the widest gap between the
  // check above and the write below. Re-check there, and refuse unless the
  // target still resolves to the very file that was verified: pinning a
  // pathname is not enough on its own, because the pinned path can itself be
  // replaced by a link to somewhere else.
  assertTrustedSpecPath(update.targetRoot, update.target);
  if (FileSystemUtils.canonicalizeExistingPath(update.target) !== verifiedTarget) {
    throw new Error(
      `'${update.id}' の仕様の書き込み先が、書き込む前に変更されました: ${update.target}`
    );
  }
  // Preserve the established in-place write semantics: symlink referents,
  // hard-linked specs, ACLs, extended attributes, and filesystems without hard
  // links must continue to behave as they did before capability retirement.
  await fs.writeFile(verifiedTarget, toWrite);
  if (options.silent) return;

  const specName = update.id;
  console.log(`${options.displayPath ?? `openspec/specs/${specName}/spec.md`} に変更を適用しています:`);
  if (counts.added) console.log(`  + ${counts.added} 追加`);
  if (counts.modified) console.log(`  ~ ${counts.modified} 更新`);
  if (counts.removed) console.log(`  - ${counts.removed} 削除`);
  if (counts.renamed) console.log(`  → ${counts.renamed} 名称変更`);
}

/** Blank out `<!-- ... -->` spans, preserving line count so indices stay aligned. */
function maskHtmlComments(content: string): string {
  const blank = (text: string) => text.replace(/[^\n]/g, ' ');
  // Linear scan: every character is visited once. A `/<!--[\s\S]*?--!?>/g`
  // replace re-scans to end of file from every `<!--`, which is quadratic on a
  // spec dense in comment openers.
  let out = '';
  let index = 0;
  for (;;) {
    const open = content.indexOf('<!--', index);
    if (open === -1) return out + content.slice(index);
    out += content.slice(index, open);
    // `--!>` is a comment terminator as well as `-->`.
    let close = -1;
    for (let i = open + 4; i < content.length; i++) {
      if (content.startsWith('-->', i)) {
        close = i + 3;
        break;
      }
      if (content.startsWith('--!>', i)) {
        close = i + 4;
        break;
      }
    }
    // A comment that is never closed runs to end of file, so everything after
    // it is commented out too. Without this an unterminated `<!--` above a
    // `## Purpose` left the commented-out header looking real (#1413).
    if (close === -1) return out + blank(content.slice(open));
    out += blank(content.slice(open, close));
    index = close;
  }
}

/**
 * Read the body of a `## Purpose` section, ignoring markdown that only appears
 * inside fenced code blocks or HTML comments. Returns undefined when the
 * section is absent or its body is empty.
 */
function extractPurposeSection(content: string): string | undefined {
  const lines = content.replace(/^﻿/, '').replace(/\r\n?/g, '\n').split('\n');
  // フロントマターを除外し、その中の `<!--` やフェンスで Purpose が隠れないようにする。
  lines.fill('', 0, findFrontmatterEnd(lines));
  const normalized = lines.join('\n');
  // Structure is read from the masked copy so a commented-out or fenced
  // `## Purpose` is not mistaken for the real one; the body is returned from
  // the original lines so an author's own comments and fences survive intact.
  const masked = maskHtmlComments(normalized).split('\n');
  const fenceMask = buildCodeFenceMask(masked);
  const isStructural = (i: number) => !fenceMask[i];

  const start = masked.findIndex((line, i) => isStructural(i) && /^##\s+Purpose(?:[ \t]+#+)?\s*$/i.test(line));
  if (start === -1) return undefined;

  let end = masked.length;
  for (let i = start + 1; i < masked.length; i++) {
    if (isStructural(i) && /^##\s+/.test(masked[i])) {
      end = i;
      break;
    }
  }

  // Emptiness is judged with fenced blocks and HTML comments blanked out, so a
  // Purpose that is only a code sample or only an unfilled template comment
  // counts as absent and falls back to the TBD placeholder.
  const hasProse = masked
    .slice(start + 1, end)
    .filter((_, offset) => isStructural(start + 1 + offset))
    .join('\n')
    .trim();
  if (!hasProse) return undefined;

  const body = lines.slice(start + 1, end).join('\n').trim();
  return body || undefined;
}

/**
 * The Purpose a new main spec would end up with, or null when carrying the
 * delta's body over would leave a spec the readers downstream cannot handle.
 *
 * Returns the parsed overview rather than a boolean so callers measure the same
 * string `validate` measures, not the raw slice out of the delta.
 */
function readableOverview(skeleton: string, specName: string): string | null {
  // HTML comments are invisible to the spec parsers but not to the file itself:
  // markdown hidden in one is skipped by the boundary scan yet still lands in
  // the spec, where it can hide the headers those parsers depend on and blank
  // the document out in any markdown renderer. Refuse rather than write a spec
  // that reads differently depending on who is reading it (#1413).
  //
  // Only the opener is disqualifying, and only because `maskHtmlComments`
  // covers unterminated comments too: a comment starting above the section
  // header therefore always masks the header, leaving no body to carry, so a
  // body can only hide content behind a `<!--` of its own. A bare `-->` hides
  // nothing and renders as text - rejecting it would throw away a Purpose over
  // prose like "ingest --> transform".
  if (skeleton.includes('<!--')) return null;
  if (findMainSpecStructureIssues(skeleton).length > 0) return null;
  try {
    // A heading or unterminated fence in the body truncates or swallows the
    // sections around it, so archive would abort or write a spec its own
    // validator rejects.
    return new MarkdownParser(skeleton).parseSpec(specName).overview.trim() || null;
  } catch {
    return null;
  }
}

/**
 * Build a skeleton spec for new capabilities. When the delta spec authored a
 * `## Purpose`, carry it over instead of the TBD placeholder (#1413) - archive
 * invents the Purpose for a brand-new main spec either way, and the author's
 * own wording beats a placeholder they then have to hand-edit.
 */
export function buildSpecSkeleton(specFolderName: string, changeName: string, purpose?: string): string {
  const titleBase = specFolderName;
  const purposeBody =
    purpose?.trim() ||
    `${PURPOSE_PLACEHOLDER_PREFIX}${changeName}${PURPOSE_PLACEHOLDER_SUFFIX}`;
  return `# ${titleBase} Specification\n\n## Purpose\n\n${purposeBody}\n\n## Requirements\n`;
}
