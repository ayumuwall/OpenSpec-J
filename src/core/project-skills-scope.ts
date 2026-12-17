/**
 * The team's choice to keep OpenSpec's skills in the repository, recorded as
 * `skillsScope: project` in `openspec/config.yaml`. It sits with the project's
 * other settings, so it is reviewed and committed like them, and a teammate
 * who pulls it is not asked again.
 */

import { promises as fs } from 'node:fs';
import path from 'node:path';
import { type Document, isAlias, isMap, isNode, isScalar, parseDocument } from 'yaml';
import { FileSystemUtils } from '../utils/file-system.js';
import { writeFileAtomically } from './file-state.js';
import { readProjectConfig, resolveConfigFilePath } from './project-config.js';

const KEY = 'skillsScope';

async function replaceConfig(projectPath: string, configPath: string, content: string): Promise<string> {
  // Replace the file behind an in-project symlink and name that file in the commit hint.
  const root = await fs.realpath(projectPath);
  const target = await fs.realpath(configPath);
  FileSystemUtils.assertProjectArtifactPath(root, target);
  // Rename alone would allow replacing a read-only file in a writable directory.
  if (!(await FileSystemUtils.canWriteFile(target))) throw new Error('設定ファイルに書き込めません。');
  const { mode, gid } = await fs.stat(target);
  await writeFileAtomically(target, content, { mode: mode & 0o777, gid });
  return path.join(projectPath, path.relative(root, target));
}

/** Whether the project recorded that its skills stay in the repository. */
export function keepsProjectSkills(projectPath: string): boolean {
  return readProjectConfig(projectPath)?.skillsScope === 'project';
}

/**
 * Return the file to commit, or undefined if the choice was already saved.
 * Throw before writing when the config can't be edited safely.
 */
export async function rememberProjectSkills(projectPath: string): Promise<string | undefined> {
  const configPath = resolveConfigFilePath(projectPath);
  if (!configPath) {
    const file = FileSystemUtils.resolveProjectArtifactPath(projectPath, 'openspec/config.yaml');
    await writeFileAtomically(file, `schema: spec-driven\n${KEY}: project\n`, { mode: 0o666 & ~process.umask() });
    return file;
  }
  FileSystemUtils.assertProjectArtifactPath(projectPath, configPath);
  const doc: Document = parseDocument(await FileSystemUtils.readFile(configPath));
  if (doc.errors.length > 0 || (doc.contents !== null && !isMap(doc.contents))) {
    throw new Error('設定は有効な YAML マッピングで記述してください。');
  }
  const scope = doc.get(KEY, true);
  const value = isAlias(scope) ? scope.resolve(doc) : scope;
  if (isScalar(value) && value.value === 'project') return;
  // Updating an anchor changes its aliases. Replacing an alias drops the link and its comments.
  if (isAlias(scope) || (isNode(scope) && scope.anchor)) {
    throw new Error('skillsScope に YAML のアンカーまたはエイリアスが使われています。先にほかの設定との参照関係を解除してください。');
  }
  doc.set(KEY, 'project');
  return replaceConfig(projectPath, configPath, doc.toString());
}

/** A failed config edit should not undo a successful install or stop an update. */
export async function rememberProjectSkillsAndReport(projectPath: string): Promise<void> {
  try {
    const saved = await rememberProjectSkills(projectPath);
    if (!saved) return;
    const file = FileSystemUtils.toPosixPath(path.relative(projectPath, saved));
    console.log(`「skillsScope: project」を保存しました。チームでこの設定を共有するには ${file} をコミットしてください。`);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    const config = resolveConfigFilePath(projectPath);
    const file = config ? FileSystemUtils.toPosixPath(path.relative(projectPath, config)) : 'openspec/config.yaml';
    console.log(
      `${file} にスキルの保存先を記録できませんでした。${reason}\n` +
      '更新時に再び確認することがあります。スキルをこのリポジトリに保持するには「skillsScope: project」を手動で設定してください。'
    );
  }
}

/** A switch to global skills must clear the saved choice before removing the project copies. */
export async function forgetProjectSkills(projectPath: string): Promise<void> {
  const configPath = resolveConfigFilePath(projectPath);
  if (!configPath) return;
  try {
    FileSystemUtils.assertProjectArtifactPath(projectPath, configPath);
    const doc = parseDocument(await FileSystemUtils.readFile(configPath));
    if (!isMap(doc.contents) || !doc.has(KEY)) return;
    if (doc.errors.length) throw new Error('YAML の誤りを修正してください。');
    doc.delete(KEY);
    await replaceConfig(projectPath, configPath, doc.toString());
  } catch (error) {
    const file = FileSystemUtils.toPosixPath(path.relative(projectPath, configPath));
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(
      `${file} の skillsScope を削除できませんでした。${reason}\n` +
      'プロジェクト内のスキルを保持しました。ファイルの権限とロックを確認してから、もう一度切り替えてください。'
    );
  }
}
