/** The presets a project links. */

import * as fs from 'node:fs';
import * as path from 'node:path';
import { isMap, parseDocument } from 'yaml';

import { isKebabId } from '../id.js';
import { resolveConfigFilePath } from '../project-config.js';
import { sanitizeInline } from '../references.js';
import { getPresetCollection, presetCollectionDir } from './download.js';
import { PresetError } from './errors.js';
import { isRepoLink, readPresetLinks, type PresetLink } from './links.js';
import { readPreset, type Preset, type PresetCollection } from './preset.js';

/**
 * Gets a project's linked presets ready, and stops if one can't be used.
 * Commands call this once, before they start, and it's the only time they go
 * online. After that, reading a linked preset is synchronous and offline.
 *
 * @param onDownload - Called before each download
 */
export async function prepareLinkedPresets(
  projectRoot: string,
  onDownload?: (repo: string) => void
): Promise<void> {
  for (const link of readPresetLinks(projectRoot)) {
    if (isRepoLink(link)) {
      await getPresetCollection(link.repo, link.sha, {
        onDownload: () => onDownload?.(link.repo),
      });
    }
    const collection = findPresetCollection(link);
    for (const name of link.use) {
      readPreset(name, collection);
    }
  }
}

/** The names of the presets a project links. The first is the default for new changes. */
export function linkedPresetNames(projectRoot: string): string[] {
  return readPresetLinks(projectRoot).flatMap((link) => link.use);
}

/**
 * Loads a preset that a project links.
 *
 * @param changeName - The change that uses the preset, for messages
 * @throws PresetError if the preset isn't linked or can't be used
 */
export function loadLinkedPreset(
  name: string,
  projectRoot: string,
  changeName?: string
): Preset {
  const links = readPresetLinks(projectRoot);
  const link = links.find(({ use }) => use.includes(name));
  if (!link) {
    const linked = links.flatMap(({ use }) => use);
    const shownName = sanitizeInline(name, 100);
    throw new PresetError(
      (changeName === undefined
        ? `'${shownName}' というプリセットはリンクされていません。`
        : `変更 '${sanitizeInline(changeName, 100)}' が使うプリセット '${shownName}' はリンクされていません。`) +
        (linked.length > 0
          ? `リンク済みのプリセット: ${linked.join(', ')}`
          : "このプロジェクトにリンクされたプリセットはありません。"),
      'preset_not_linked',
      {
        target: 'preset',
        fix: `次のコマンドで${changeName === undefined ? 'リンク' : '再リンク'}してください: openspec preset add ${isKebabId(name) ? name : '<preset>'} <repo-or-path>`,
      }
    );
  }
  return readPreset(name, findPresetCollection(link));
}

/** Loads every preset that a project links, in order. */
export function loadLinkedPresets(projectRoot: string): Preset[] {
  return readPresetLinks(projectRoot).flatMap((link) => {
    const collection = findPresetCollection(link);
    return link.use.map((name) => readPreset(name, collection));
  });
}

/**
 * Stops if a repo that only points to a store links presets itself. The
 * store's config.yaml decides which presets are linked, so these would be
 * ignored.
 */
export function assertPointerLinksNoPresets(pointerRoot: string, storeId: string): void {
  const filePath = resolveConfigFilePath(pointerRoot);
  if (filePath === null) {
    return;
  }
  let config;
  try {
    config = parseDocument(fs.readFileSync(filePath, 'utf-8')).contents;
  } catch {
    return;
  }
  if (isMap(config) && config.has('presets')) {
    throw new PresetError(
      `${filePath} はストア '${storeId}' を参照するだけなので、ここにある presets は無視されます。`,
      'preset_link_invalid',
      { target: 'config.presets', fix: "presets をストアの openspec/config.yaml に移してください。" }
    );
  }
}

/** Finds a link's preset collection on this machine. */
export function findPresetCollection(link: PresetLink): PresetCollection {
  if (isRepoLink(link)) {
    const dir = presetCollectionDir(link.repo, link.sha);
    if (!isDirectory(dir)) {
      throw new PresetError(
        `プリセット集 ${link.repo} がまだダウンロードされていません。`,
        'preset_collection_missing',
        { target: 'config.presets', fix: '次のコマンドでダウンロードしてください: openspec list' }
      );
    }
    return { name: link.repo, dir, downloaded: true };
  }
  if (!path.isAbsolute(link.path) || !isDirectory(link.path)) {
    throw new PresetError(
      `このマシンにプリセット集 ${link.path} がありません。`,
      'preset_collection_missing',
      {
        target: 'config.presets',
        fix: `Git リポジトリからのリンクに切り替えるには、次を実行してください: openspec preset add ${link.use.join(' ')} <repo>`,
      }
    );
  }
  return { name: link.path, dir: link.path, downloaded: false };
}

/** Whether there's a folder there that this user can see. */
export function isDirectory(dir: string): boolean {
  try {
    return fs.statSync(dir).isDirectory();
  } catch {
    return false;
  }
}
