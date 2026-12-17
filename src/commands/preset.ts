/** `openspec preset`: links presets to a project. */

import { addPresets } from '../core/presets/add.js';
import { PresetError } from '../core/presets/errors.js';
import { planExtract, runExtract } from '../core/presets/extract.js';
import { updatePresets, type UpdatedPresets } from '../core/presets/update.js';
import { resolveRootForCommand } from '../core/root-selection.js';
import { emitFailure } from './shared-output.js';

export async function presetAddCommand(args: string[]): Promise<void> {
  await report(async () => {
    const presets = args.slice(0, -1);
    const repoOrPath = args.at(-1);
    if (presets.length === 0 || repoOrPath === undefined) {
      throw new PresetError(
        'プリセットを 1 つ以上指定し、続けてリンク元のリポジトリまたはパスを指定してください。',
        'preset_arguments_missing',
        { fix: '使い方: openspec preset add <preset...> <repo-or-path>' }
      );
    }

    const result = await addPresets(await findProject(), presets, repoOrPath, sayDownloading);
    const from = result.sha ? `${result.from} のコミット ${result.sha}` : result.from;
    if (result.added.length > 0) {
      console.log(`${from} から ${result.added.join(', ')} をリンクしました。`);
    }
    if (result.alreadyLinked.length > 0) {
      console.log(`${from} からリンク済み: ${result.alreadyLinked.join(', ')}`);
    }
    for (const { name, path } of result.replaced) {
      console.log(`${path} にある ${name} へのリンクを置き換えました。`);
    }
    if (result.newDefault) {
      const { preset, insteadOf } = result.newDefault;
      console.log(`新しい変更にはスキーマ ${insteadOf} に代わってプリセット ${preset} を使います。`);
    }
  });
}

export async function presetUpdateCommand(repo?: string): Promise<void> {
  await report(async () => {
    const updates = await updatePresets(await findProject(), repo, sayDownloading);
    console.log(
      updates.length > 0
        ? updates.map(describeUpdate).join('\n\n')
        : "更新対象はありません。このプロジェクトにはリポジトリからリンクしたプリセットがありません。"
    );
  });
}

export async function presetExtractCommand(name: string, folder: string): Promise<void> {
  await report(async () => {
    const root = await resolveRootForCommand({}, { allowImplicitRoot: false });
    const plan = await planExtract(root!, name, folder);
    runExtract(plan);

    console.log(`プリセット ${name} を作成しました: ${plan.presetPath}`);
    if (plan.updatedChanges.length > 0) {
      console.log(`このプリセットに切り替えた変更: ${plan.updatedChanges.join(', ')}`);
    }
    if (plan.changesLosingSettings.length > 0) {
      console.error(
        `警告: 次の変更にはプロジェクトの ${plan.movedSettings.join(', ')} が適用されなくなります: ${plan.changesLosingSettings.join(', ')}`
      );
    }
    console.log(
      `\nプリセットはこのマシンでのみ有効なパスでリンクされています。` +
        `${plan.folder} を Git リポジトリにプッシュした後、そのリポジトリからリンクしてください:\n` +
        `  openspec preset add ${name} <repo>`
    );
  });
}

/** Describes an update in Markdown, so that it can go in a pull request description. */
function describeUpdate({ repo, from, to, presets, changes }: UpdatedPresets): string {
  if (from === to) {
    return `${repo} はすでに最新です。`;
  }
  const moved = `${repo} を更新しました\n更新前: ${from}\n更新後: ${to}`;
  const names = presets.join(', ');
  if ('unknown' in changes) {
    return `${moved}\n\n${names} の変更内容を表示できません。${changes.unknown}`;
  }
  if (changes.diff === '') {
    return `${moved}\n\n${names} に変更はありません。`;
  }
  // Longer than any fence in the diff, because templates are Markdown too.
  const longest = Math.max(2, ...[...changes.diff.matchAll(/`+/g)].map(([run]) => run.length));
  const fence = '`'.repeat(longest + 1);
  // The diff can have a change that leaves content the same, such as a file's mode.
  const changed = changes.changed.length > 0 ? changes.changed.join(', ') : names;
  return `${moved}\n\n${changed} の変更:\n\n${fence}diff\n${changes.diff.trimEnd()}\n${fence}`;
}

/** Finds the project, even if it has broken links that these commands can fix. */
async function findProject(): Promise<string> {
  const root = await resolveRootForCommand({}, { allowImplicitRoot: false, preparePresets: false });
  return root!.path; // Null only in JSON output.
}

function sayDownloading(repo: string): void {
  console.error(`プリセット集 ${repo} をダウンロードしています...`);
}

async function report(command: () => Promise<void>): Promise<void> {
  try {
    await command();
  } catch (error) {
    emitFailure(false, {}, error, 'preset_error');
  }
}
