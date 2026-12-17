/**
 * `openspec store bind` and `openspec store unbind`.
 *
 * OpenSpec validates and records which checkout a project directory uses. It
 * never creates, moves, or deletes the checkout: the agent or other tooling
 * does all Git work.
 */
import * as path from 'node:path';

import { classifyOpenSpecDir } from '../project-config.js';
import {
  assertNotNestedGitCheckout,
  checkStoreCheckout,
  findQualifyingRootSync,
  readRegisteredCheckout,
} from '../root-selection.js';
import {
  readStoreCheckoutBindingSync,
  removeStoreCheckoutBinding,
  writeStoreCheckoutBinding,
} from './binding.js';
import { StoreError } from './errors.js';
import type { StorePathOptions } from './foundation.js';

const TARGET = 'store.checkout';

export interface BindStoreCheckoutInput extends StorePathOptions {
  targetPath: string;
  cwd?: string;
}

export interface BindStoreCheckoutResult {
  store: string;
  project: string;
  path: string;
  binding: string;
  changed: boolean;
}

function findProject(cwd: string): string {
  const project = findQualifyingRootSync(cwd);
  if (!project) {
    throw new StoreError(
      '現在のディレクトリからストアを宣言したプロジェクトが見つかりませんでした。',
      'store_bind_no_project',
      {
        target: TARGET,
        fix: 'openspec/config.yaml でストアを宣言しているプロジェクト内で実行してください。',
      }
    );
  }
  return project;
}

/** The project that declares a dedicated store, found from any subfolder. */
function requireDedicatedProject(cwd: string): { root: string; storeId: string } {
  const root = findProject(cwd);
  const { hasPlanningShape, pointer } = classifyOpenSpecDir(root);
  if (hasPlanningShape) {
    throw new StoreError(
      `${root} 自体が OpenSpec ルートなので、関連付けるストアのチェックアウトはありません。`,
      'store_bind_not_a_pointer_project',
      {
        target: TARGET,
        fix: 'openspec/config.yaml でストアを宣言しているプロジェクトから実行してください。',
      }
    );
  }
  if (pointer.value === undefined || pointer.checkout !== 'dedicated') {
    const configPath = pointer.filePath ?? path.join(root, 'openspec', 'config.yaml');
    throw new StoreError(
      `${configPath} に checkout: dedicated を指定したストア宣言がないため、関連付ける対象がありません。`,
      'store_bind_not_dedicated',
      {
        target: TARGET,
        fix: `${configPath} でストアを "checkout: dedicated" を含むマップとして宣言するか、登録済みのチェックアウトを引き続き使用してください。`,
      }
    );
  }
  return { root, storeId: pointer.value };
}

export async function bindStoreCheckout(
  input: BindStoreCheckoutInput
): Promise<BindStoreCheckoutResult> {
  const cwd = input.cwd ?? process.cwd();
  const project = requireDedicatedProject(cwd);
  assertNotNestedGitCheckout(cwd, project.root);

  // A relative path is relative to where the command ran, not the project root.
  const checkout = await checkStoreCheckout(
    project.storeId,
    path.resolve(cwd, input.targetPath)
  );
  if ('problem' in checkout) {
    throw new StoreError(checkout.problem, 'store_bind_not_a_checkout', {
      target: TARGET,
      fix: `${project.storeId} リポジトリの既存のチェックアウトを関連付けてください。`,
    });
  }
  const target = checkout.root;

  // The registered checkout is the shared one this setting exists to keep
  // project directories out of. Registration itself is optional.
  const registered = await readRegisteredCheckout(project.storeId, input.globalDataDir);
  if (registered?.path === target) {
    throw new StoreError(
      `${target} は '${project.storeId}' の登録済み共有チェックアウトです。checkout: dedicated のプロジェクトには関連付けられません。`,
      'store_bind_registered_checkout',
      {
        target: TARGET,
        fix: 'これを基に別のチェックアウトを新しく作成して関連付けてください。作成できない場合は作業を止めてユーザーに報告してください。',
      }
    );
  }

  const wanted = { store: project.storeId, path: target, project: project.root };
  const result = { ...wanted, binding: '', changed: false };

  // Two project directories may bind one checkout: sharing on purpose is the
  // user's call, so nothing tracks who else bound it.
  let existing = readStoreCheckoutBindingSync(project.root);
  if (existing.kind === 'none') {
    try {
      return { ...result, binding: await writeStoreCheckoutBinding(project.root, wanted), changed: true };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') {
        throw error;
      }
      // Another bind wrote first. Judge its binding like any existing one.
      existing = readStoreCheckoutBindingSync(project.root);
    }
  }
  if (
    existing.kind === 'ok' &&
    existing.binding.path === wanted.path &&
    existing.binding.project === wanted.project &&
    existing.binding.store === wanted.store
  ) {
    return { ...result, binding: existing.filePath };
  }
  const current = existing.kind === 'ok' ? existing.binding.path : existing.filePath;
  throw new StoreError(
    `このディレクトリにはすでにストアのチェックアウトが関連付けられています（${current}）。`,
    'store_bind_already_bound',
    {
      target: TARGET,
      fix: '作業を止めてユーザーに報告してください。意図的にチェックアウトを切り替える場合は、先に openspec store unbind を実行してください。',
    }
  );
}

export interface UnbindStoreCheckoutResult {
  project: string;
  /** The checkout the removed binding named, when it could be read. */
  path: string | null;
  removed: boolean;
}

/**
 * Forgets the binding. Never deletes the checkout or anything in it. Works
 * whatever the config now says, so a project that went back to the shared
 * checkout can still clean up.
 */
export async function unbindStoreCheckout(
  input: { cwd?: string } = {}
): Promise<UnbindStoreCheckoutResult> {
  const cwd = input.cwd ?? process.cwd();
  const project = findProject(cwd);
  assertNotNestedGitCheckout(cwd, project);
  const existing = readStoreCheckoutBindingSync(project);
  const removed = await removeStoreCheckoutBinding(project);
  return {
    project,
    path: existing.kind === 'ok' ? existing.binding.path : null,
    removed,
  };
}
