/**
 * Strict reader for the `presets` list in openspec/config.yaml.
 *
 * `readProjectConfig` ignores fields it can't understand, with a warning.
 * Ignoring a bad entry here would drop a team's rules from every change, so
 * this reader stops with an error instead.
 */

import { readFileSync } from 'node:fs';
import * as path from 'node:path';

import { FileSystemUtils } from '../../utils/file-system.js';
import { isKebabId, KEBAB_ID_DESCRIPTION } from '../id.js';
import { parseConfigYaml, resolveConfigFilePath } from '../project-config.js';
import { PresetError } from './errors.js';
import { repoUrlProblem } from './git.js';

/** Presets linked from a git repo, at one commit. */
export interface RepoPresetLink {
  repo: string;
  sha: string;
  use: string[];
}

/** Presets linked from a folder on this machine. */
export interface FolderPresetLink {
  /** As config.yaml has it, until `readPresetLinks` makes it absolute. */
  path: string;
  use: string[];
}

/** One entry in the `presets` list: one preset collection, and the presets used from it. */
export type PresetLink = RepoPresetLink | FolderPresetLink;

const LINK_KEYS = ['repo', 'sha', 'path', 'use'];
const FULL_SHA = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/i;
/** Finds a top-level `presets` key in a file that isn't valid YAML. */
const PRESETS_KEY = /^(['"]?)presets\1\s*:/m;

export function isRepoLink(link: PresetLink): link is RepoPresetLink {
  return 'repo' in link;
}

/** How messages name a link's preset collection. */
export function presetCollectionName(link: PresetLink): string {
  return isRepoLink(link) ? link.repo : link.path;
}

/** The presets a project links, in the order config.yaml lists them. */
export function readPresetLinks(projectRoot: string): PresetLink[] {
  const filePath = resolveConfigFilePath(projectRoot);
  if (filePath === null) {
    return [];
  }

  let content: string;
  try {
    content = readFileSync(filePath, 'utf-8');
  } catch {
    return []; // readProjectConfig warns about a file it can't read.
  }

  let raw: unknown;
  try {
    raw = parseConfigYaml(content);
  } catch (error) {
    // readProjectConfig warns and carries on, which would drop the presets.
    if (!PRESETS_KEY.test(content)) {
      return [];
    }
    const reason = error instanceof Error ? error.message.split('\n')[0] : String(error);
    throw new PresetError(
      `${filePath} から presets を読み取れませんでした: ${reason}`,
      'preset_link_invalid',
      { target: 'config.presets', fix: `${filePath} の YAML を修正してください。` }
    );
  }

  if (!isPlainObject(raw)) {
    return [];
  }
  return resolvePresetLinks(raw.presets, filePath);
}

/** Checks the value of `presets`, and makes each folder's path absolute. */
export function resolvePresetLinks(raw: unknown, filePath: string): PresetLink[] {
  return parsePresetLinks(raw, filePath).map((link) =>
    isRepoLink(link) ? link : { ...link, path: resolveFolder(filePath, link.path) }
  );
}

/**
 * The `path` to write in config.yaml for a folder: relative to config.yaml's
 * folder if the user gave a relative path, and absolute otherwise.
 *
 * @param configPath - Where config.yaml is, or would be
 * @param given - The path as the user typed it
 */
export function folderLinkPath(configPath: string, given: string): string {
  const folder = path.resolve(given);
  if (path.isAbsolute(given)) {
    return folder;
  }
  // Compares real paths, since the project might be given through a symlink.
  const relative = path.relative(
    FileSystemUtils.canonicalizeExistingPath(path.dirname(configPath)),
    FileSystemUtils.canonicalizeExistingPath(folder)
  );
  // On Windows, a folder on another drive has no relative path.
  if (path.isAbsolute(relative)) {
    return folder;
  }
  // Forward slashes work on every platform.
  return relative.split(path.sep).join('/') || '.';
}

/** A relative path is relative to config.yaml's folder, not to the current one. */
function resolveFolder(configPath: string, folder: string): string {
  // An absolute path from the other platform stays as it is, so that a
  // teammate's Windows path reads as missing on a Mac, rather than as relative.
  if (path.posix.isAbsolute(folder) || path.win32.isAbsolute(folder)) {
    return folder;
  }
  return path.resolve(path.dirname(configPath), folder.replace(/\\/g, '/'));
}

/** Checks the value of `presets`. `filePath` is only for messages. */
export function parsePresetLinks(raw: unknown, filePath: string): PresetLink[] {
  if (raw === undefined || raw === null) {
    return [];
  }
  if (!Array.isArray(raw)) {
    throw new PresetError(`${filePath} の presets はリストで指定してください。`, 'preset_link_invalid', {
      target: 'config.presets',
      fix: 'presets の各項目を "- repo:" または "- path:" で始めてください。',
    });
  }

  const links = raw.map((entry, index) => parsePresetLink(entry, index, filePath));

  const linkedFrom = new Map<string, PresetLink>();
  for (const link of links) {
    for (const name of link.use) {
      const other = linkedFrom.get(name);
      if (other) {
        throw new PresetError(
          `${filePath} で '${name}' が ${presetCollectionName(other)} と ${presetCollectionName(link)} の両方からリンクされています。`,
          'preset_name_conflict',
          { target: 'config.presets', fix: `どちらか一方から '${name}' を削除してください。` }
        );
      }
      linkedFrom.set(name, link);
    }
  }
  return links;
}

function parsePresetLink(entry: unknown, index: number, filePath: string): PresetLink {
  const at = `${filePath} の presets[${index}]`;
  const fail = (problem: string, fix: string): never => {
    throw new PresetError(`${at} ${problem}`, 'preset_link_invalid', {
      target: `config.presets[${index}]`,
      fix,
    });
  };

  if (!isPlainObject(entry)) {
    return fail(
      "はプリセット集ではありません。",
      'repo と sha の組、または path を指定し、リンクするプリセットを use に列挙してください。'
    );
  }

  const { repo, sha, path: folder } = entry;
  if (repo !== undefined && folder !== undefined) {
    return fail(
      'に repo と path の両方が設定されています。',
      'Git リポジトリなら repo と sha を、ローカルフォルダーなら path を残してください。'
    );
  }
  const unknownKeys = Object.keys(entry).filter((key) => !LINK_KEYS.includes(key));
  if (unknownKeys.length > 0) {
    return fail(
      `に不明なフィールドがあります: ${unknownKeys.join(', ')}`,
      `使用できるのは ${LINK_KEYS.join(', ')} だけです。`
    );
  }

  if (repo !== undefined) {
    if (typeof repo !== 'string' || repo.trim().length === 0) {
      return fail('の repo には Git リポジトリの URL が必要です。', 'repo に HTTPS または SSH の URL を指定してください。');
    }
    // Checked first, because other errors can name the URL.
    const urlProblem = repoUrlProblem(repo.trim());
    if (urlProblem) {
      return fail(urlProblem.problem, urlProblem.fix);
    }
    if (typeof sha !== 'string' || !FULL_SHA.test(sha)) {
      return fail(
        'の sha にはコミットハッシュ全体が必要です。',
        'sha にコミットハッシュの全40文字を指定し、数字だけの場合は引用符で囲んでください。'
      );
    }
    return { repo: repo.trim(), sha: sha.toLowerCase(), use: parseUse(entry.use, fail) };
  }

  if (folder !== undefined) {
    if (typeof folder !== 'string' || folder.trim().length === 0) {
      return fail('の path にはフォルダーが必要です。', "path にフォルダーのパスを指定してください。");
    }
    if (sha !== undefined) {
      return fail('に sha と path が併記されています。', 'sha を削除してください。sha は repo と組み合わせる場合のみ有効です。');
    }
    // Neither is relative to config.yaml: ~ needs a shell, and C:presets is
    // relative to the current folder on that drive.
    if (/^~|^[A-Za-z]:(?![\\/])/.test(folder)) {
      return fail(
        `に OpenSpec で使用できないパスがあります: ${folder}`,
        "path にフォルダーの絶対パスか、このファイルのあるフォルダーからの相対パスを指定してください。"
      );
    }
    return { path: folder, use: parseUse(entry.use, fail) };
  }

  return fail(
    "にプリセットの場所が指定されていません。",
    'Git リポジトリなら repo と sha を、ローカルフォルダーなら path を指定してください。'
  );
}

function parseUse(use: unknown, fail: (problem: string, fix: string) => never): string[] {
  if (!Array.isArray(use) || use.length === 0) {
    return fail("の use にプリセットがありません。", 'use: [my-preset] のように1つ以上のプリセットを指定してください。');
  }
  const names: string[] = [];
  for (const name of use) {
    if (typeof name !== 'string' || !isKebabId(name)) {
      return fail(
        `の use に '${String(name)}' があります。プリセット名${KEBAB_ID_DESCRIPTION}。`,
        'プリセット集の presets フォルダーにあるファイル名から ".yaml" を除いて指定してください。'
      );
    }
    if (names.includes(name)) {
      return fail(`の use に '${name}' が重複しています。`, '各プリセットは一度だけ指定してください。');
    }
    names.push(name);
  }
  return names;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
