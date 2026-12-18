/**
 * Relationship health composition (slice 3.6).
 *
 * One read-only answer to "are the roots this work relates to available
 * on this machine?" — pure composition over inputs the doctor command
 * gathers. The lock's four categories stay separated: root health,
 * store metadata health, and reference health. Nothing here (or
 * downstream) clones, syncs, or repairs.
 */
import { makeStoreDiagnostic, type StoreDiagnostic } from './store/errors.js';
import { sanitizeInline, type ReferenceIndexEntry } from './references.js';
import { storePointerProblem, type StorePointerMalformed } from './project-config.js';
import { toRootOutput, type ResolvedOpenSpecRoot } from './root-selection.js';

export interface RelationshipHealth {
  root: {
    path: string;
    source: ResolvedOpenSpecRoot['source'];
    store_id?: string;
    /** The binding file, when the root is a dedicated store checkout. */
    binding?: string;
    healthy: boolean;
    status: StoreDiagnostic[];
  };
  store: {
    id: string;
    metadata: { present: boolean; valid: boolean; remote?: string };
    origin_url?: string;
    drift?: { ahead: number; behind: number };
    status: StoreDiagnostic[];
  } | null;
  references: ReferenceIndexEntry[];
  status: StoreDiagnostic[];
}

export interface InspectRelationshipsInput {
  root: ResolvedOpenSpecRoot;
  rootHealthy: boolean;
  rootStatus?: StoreDiagnostic[];
  /** Store facts for store-backed roots (explicit or declared). */
  storeFacts?: {
    id: string;
    metadataPresent: boolean;
    metadataValid: boolean;
    canonicalRemote?: string;
    originUrl?: string;
    drift?: { ahead: number; behind: number };
  };
  referenceEntries: ReferenceIndexEntry[];
  registryUnreadable: boolean;
  /** A real root whose config also declares a store: pointer (3.2). */
  bothShapesPointer?: { value: string; filePath: string };
  /** A real root whose store: pointer value is malformed (3.2). */
  malformedPointer?: { filePath: string; reason: StorePointerMalformed };
  /** Reference declarations in a pointer directory's own config are inert. */
  inertPointerDeclarations?: { filePath: string; fields: string[] };
}

function warning(code: string, message: string, fix: string): StoreDiagnostic {
  return makeStoreDiagnostic('warning', code, message, { target: 'relationships', fix });
}

export function inspectRelationships(input: InspectRelationshipsInput): RelationshipHealth {
  const status: StoreDiagnostic[] = [];

  if (input.registryUnreadable) {
    status.push(
      warning(
        'relationship_registry_unreadable',
        'ストアレジストリを読み取れないため、参照先の状態を確認できません。',
        '次のコマンドを実行してください: openspec store doctor'
      )
    );
  }

  if (input.bothShapesPointer) {
    status.push(
      warning(
        'root_pointer_ignored',
        `${input.bothShapesPointer.filePath} はストア '${input.bothShapesPointer.value}' を宣言していますが、このディレクトリは実際の OpenSpec ルートです。この宣言は無視します。`,
        `${input.bothShapesPointer.filePath} から store: 行を削除するか、計画ファイルをストアへ移動してください。`
      )
    );
  }

  if (input.malformedPointer) {
    status.push(
      warning(
        'root_pointer_invalid',
        `${input.malformedPointer.filePath} の store: で指定したストアを参照できません（${storePointerProblem(input.malformedPointer.reason)}）。`,
        `${input.malformedPointer.filePath} の store: 行を修正または削除してください。`
      )
    );
  }

  if (input.inertPointerDeclarations && input.inertPointerDeclarations.fields.length > 0) {
    status.push(
      warning(
        'pointer_declarations_inert',
        `コマンドは参照先のストアの設定を読み込むため、${input.inertPointerDeclarations.filePath} の ${input.inertPointerDeclarations.fields.join('、')} の設定は反映されません。`,
        `${input.inertPointerDeclarations.fields.join('/')} の設定をストアの openspec/config.yaml に移してください。`
      )
    );
  }

  // Store section: metadata facts + the divergence info note.
  let store: RelationshipHealth['store'] = null;
  if (input.storeFacts) {
    const storeStatus: StoreDiagnostic[] = [];
    if (
      input.storeFacts.canonicalRemote &&
      input.storeFacts.originUrl &&
      input.storeFacts.canonicalRemote !== input.storeFacts.originUrl
    ) {
      storeStatus.push(
        makeStoreDiagnostic(
          'info',
          'store_remote_divergence',
          `store.yaml の remote（${sanitizeInline(input.storeFacts.canonicalRemote, 200)}）とチェックアウトの origin（${sanitizeInline(input.storeFacts.originUrl, 200)}）が一致しません。`,
          { target: 'store.metadata' }
        )
      );
    }
    // Checkout behind its upstream tracking ref: a read-only staleness
    // signal, not a version pin — OpenSpec never syncs stores, so this
    // compares against the local upstream ref, not the live remote.
    // Behind means teammates on newer commits may resolve different specs.
    // Ahead-only is normal (OpenSpec never pushes stores), so it stays quiet.
    const drift = input.storeFacts.drift;
    if (drift && drift.behind > 0) {
      const behindCommits = `${drift.behind} コミット`;
      storeStatus.push(
        makeStoreDiagnostic(
          'info',
          'store_checkout_drift',
          drift.ahead > 0
            ? `このストアのチェックアウトは追跡先のブランチから分岐しています（${drift.behind} コミット遅れ、${drift.ahead} コミット進み）。新しいコミットを使っているチームメンバーとは、参照する仕様が異なる場合があります。`
            : `このストアのチェックアウトは追跡先のブランチより ${behindCommits}遅れています。新しいコミットを使っているチームメンバーとは、参照する仕様が異なる場合があります。`,
          { target: 'store.git' }
        )
      );
    }
    store = {
      id: input.storeFacts.id,
      metadata: {
        present: input.storeFacts.metadataPresent,
        valid: input.storeFacts.metadataValid,
        ...(input.storeFacts.canonicalRemote
          ? { remote: input.storeFacts.canonicalRemote }
          : {}),
      },
      ...(input.storeFacts.originUrl ? { origin_url: input.storeFacts.originUrl } : {}),
      ...(drift ? { drift } : {}),
      status: storeStatus,
    };
  }

  return {
    root: {
      ...toRootOutput(input.root),
      healthy: input.rootHealthy,
      status: input.rootStatus ?? [],
    },
    store,
    references: input.referenceEntries,
    status,
  };
}
