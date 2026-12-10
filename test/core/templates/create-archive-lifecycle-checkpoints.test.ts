import { describe, it, expect } from 'vitest';
import {
  getOpsxProposeCommandTemplate,
  getOpsxProposeSkillTemplate,
} from '../../../src/core/templates/workflows/propose.js';
import {
  getNewChangeSkillTemplate,
  getOpsxNewCommandTemplate,
} from '../../../src/core/templates/workflows/new-change.js';
import { getFfChangeSkillTemplate, getOpsxFfCommandTemplate } from '../../../src/core/templates/workflows/ff-change.js';
import { getExploreSkillTemplate, getOpsxExploreCommandTemplate } from '../../../src/core/templates/workflows/explore.js';
import { getOnboardSkillTemplate, getOpsxOnboardCommandTemplate } from '../../../src/core/templates/workflows/onboard.js';
import {
  getArchiveChangeSkillTemplate,
  getOpsxArchiveCommandTemplate,
} from '../../../src/core/templates/workflows/archive-change.js';
import {
  getBulkArchiveChangeSkillTemplate,
  getOpsxBulkArchiveCommandTemplate,
} from '../../../src/core/templates/workflows/bulk-archive-change.js';

/** The text of one numbered step, up to the next numbered step or bold section. */
function step(body: string, n: number): string {
  const start = body.indexOf(`\n${n}. **`);
  expect(start, `step ${n} exists`).toBeGreaterThan(-1);
  const next = body.indexOf(`\n${n + 1}. **`, start);
  return body.slice(start, next === -1 ? body.indexOf('\n**', start + 1) : next);
}

const proposeBodies: Array<[string, string]> = [
  ['propose skill', getOpsxProposeSkillTemplate().instructions],
  ['propose command', getOpsxProposeCommandTemplate().content],
];
const newBodies: Array<[string, string]> = [
  ['new skill', getNewChangeSkillTemplate().instructions],
  ['new command', getOpsxNewCommandTemplate().content],
];
const ffBodies: Array<[string, string]> = [
  ['fast-forward skill', getFfChangeSkillTemplate().instructions],
  ['fast-forward command', getOpsxFfCommandTemplate().content],
];
const exploreBodies: Array<[string, string]> = [
  ['explore skill', getExploreSkillTemplate().instructions],
  ['explore command', getOpsxExploreCommandTemplate().content],
];
const onboardBodies: Array<[string, string]> = [
  ['onboard skill', getOnboardSkillTemplate().instructions],
  ['onboard command', getOpsxOnboardCommandTemplate().content],
];
const creators = [...newBodies, ...proposeBodies, ...ffBodies, ...exploreBodies, ...onboardBodies];
const archiveBodies: Array<[string, string]> = [
  ['archive skill', getArchiveChangeSkillTemplate().instructions],
  ['archive command', getOpsxArchiveCommandTemplate().content],
];
const bulkBodies: Array<[string, string]> = [
  ['bulk-archive skill', getBulkArchiveChangeSkillTemplate().instructions],
  ['bulk-archive command', getOpsxBulkArchiveCommandTemplate().content],
];

const CREATE_READ = 'openspec instructions create --json';

describe('lifecycle checkpoints never call the lookup command', () => {
  it('takes actions from operation reads only', () => {
    for (const [label, body] of [...proposeBodies, ...newBodies, ...archiveBodies, ...bulkBodies]) {
      expect(body, label).not.toMatch(/```bash\n\s*openspec lifecycle actions/);
      expect(body, label).toMatch(/`openspec lifecycle actions` は実行し(?:ない|ません)/);
      expect(body, label).toContain(
        '入力待ちを含め、各アクションの内容はその `instructions` に従'
      );
    }
  });
});

describe('change.create.before in propose', () => {
  it('reads create inputs in step 2 instead of openspec context and config.yaml', () => {
    for (const [label, body] of proposeBodies) {
      const s2 = step(body, 2);
      expect(s2, label).toContain(`\`${CREATE_READ}\``);
      expect(s2, label).toContain('`lifecycle`（`before`、`completed`、`handling`）または `lifecycleError`');
      expect(s2, label).toContain('どちらもなければライフサイクル処理を省略します。');
      expect(s2, label).not.toContain('config.yaml');
    }
  });

  it('falls back to openspec context when the CLI predates instructions create', () => {
    for (const [label, body] of proposeBodies) {
      const s2 = step(body, 2);
      expect(s2, label).toContain('JSON に `root` がなければ、`instructions create` に未対応の CLI');
      expect(s2, label).toContain('同じ方法で `openspec context --json` を実行');
      expect(s2, label).toContain('計画前のコンテキストとライフサイクルアクションなしで進めます');
    }
  });
});

describe('change.create.before in new', () => {
  it('uses the create read as the project check, before openspec new change', () => {
    for (const [label, body] of newBodies) {
      const s3 = step(body, 3);
      expect(s3, label).toContain(`\`${CREATE_READ}\``);
      expect(s3, label).toContain('作成時の **プロジェクト確認**');
    }
  });

  it('falls back to the list-based project check when the CLI predates instructions create', () => {
    for (const [label, body] of newBodies) {
      expect(step(body, 3), label).toContain(
        '古い CLI の JSON に `root` がない場合は、`openspec list --json` で確認し、ライフサイクルアクションを処理せずに進みます。'
      );
    }
  });

});

describe('Create checkpoints in every built-in creator', () => {
  it.each(creators)('%s brackets the scaffold with actions from the initial read', (_label, body) => {
    const read = body.indexOf(CREATE_READ);
    const error = body.indexOf('`lifecycleError` があれば `issues` と `fix` を報告し');
    const before = body.indexOf('`lifecycle.before` があれば `lifecycle.handling` に従って');
    const scaffolds = [...body.matchAll(/^ *(?:openspec new change "<name>"|1\. アーティファクトを作成する前に `openspec new change "<name>")/gm)];
    const firstScaffold = scaffolds[0]?.index ?? -1;
    const lastScaffold = scaffolds.at(-1)?.index ?? -1;
    const failure = body.indexOf('`openspec new change` に失敗したら');
    const completed = body.indexOf('計画用アーティファクトを書き込む前に、先ほどの応答に含まれる `lifecycle.completed`', failure);
    const status = body.indexOf('openspec status --change', firstScaffold);

    expect(read).toBeGreaterThanOrEqual(0);
    expect(error).toBeGreaterThan(read);
    expect(before).toBeGreaterThan(error);
    expect(firstScaffold).toBeGreaterThan(before);
    expect(failure).toBeGreaterThan(lastScaffold);
    expect(completed).toBeGreaterThan(failure);
    expect(status).toBeGreaterThan(completed);
    expect(body.slice(completed, status)).toContain('`lifecycle.handling` に従って一度だけ処理します');
    expect(body).not.toMatch(/^ *openspec lifecycle actions/m);
  });

  it.each(exploreBodies)('%s handles Create only within confirmed new-change capture', (_label, body) => {
    const gate = body.indexOf('作成の承認後は');
    const existing = body.indexOf('### 変更が存在する場合');
    expect(gate).toBeGreaterThan(-1);
    expect(body.indexOf(CREATE_READ)).toBeGreaterThan(gate);
    expect(body.lastIndexOf('lifecycle.completed')).toBeLessThan(existing);
    expect(body.slice(existing)).not.toContain(CREATE_READ);
  });

  it.each(onboardBodies)('%s handles Create only for the real change and uses the Apply workflow', (_label, body) => {
    const acknowledged = body.indexOf('続行前にユーザーの了承を待つ。');
    const create = body.indexOf('## フェーズ 4: 変更を作成');
    const plan = body.indexOf('## フェーズ 5: Proposal');
    expect(acknowledged).toBeGreaterThan(-1);
    expect(create).toBeGreaterThan(acknowledged);
    expect(body.indexOf(CREATE_READ)).toBeGreaterThan(create);
    expect(body.lastIndexOf('lifecycle.completed')).toBeLessThan(plan);
    const apply = body.slice(body.indexOf('## フェーズ 9: Apply'), body.indexOf('## フェーズ 10: Archive'));
    expect(apply).toContain('/opsx:apply');
    expect(apply).toContain('Apply が一時停止したりブロックされたりした場合');
    expect(apply).toContain('Apply が使えない場合');
  });

  it.each([...newBodies, ...proposeBodies, ...ffBodies, ...onboardBodies])('%s skips creation when resuming', (_label, body) => {
    expect(body.indexOf('既存の変更を続ける場合')).toBeGreaterThanOrEqual(0);
    expect(body.indexOf('既存の変更を続ける場合')).toBeLessThan(body.indexOf('`lifecycle.before` があれば `lifecycle.handling` に従って'));
  });
});

describe('change.archive.* in archive', () => {
  it('reads lifecycle from the existing archive-inputs read', () => {
    for (const [label, body] of archiveBodies) {
      const s1 = step(body, 1);
      expect(s1, label).toContain('openspec instructions archive --change "<name>" --json');
      expect(s1, label).toContain('`lifecycle`（`before`、`completed`、`handling`）または `lifecycleError`');
      expect(s1, label).toContain('古い CLI では両方とも省略されます。どちらもなければ、以下のライフサイクル処理は省略します。');
      expect(s1, label).toContain('ライフサイクルアクションなし');
    }
  });

  it('handles before, or stops on lifecycleError, before syncing specs or moving the change', () => {
    for (const [label, body] of archiveBodies) {
      const s4 = step(body, 4);
      const error = s4.indexOf(
        '`lifecycleError` があれば、`issues` と `fix` を報告し、仕様の同期や変更の移動前に停止します。'
      );
      const noDeltas = s4.slice(s4.indexOf('`specs` 項目がない'), s4.indexOf('**仕様差分がある場合:**'));
      expect(noDeltas, label).toContain('同期を省略し、下記のアーカイブ先の再確認へ進みます');
      expect(noDeltas, label).toContain('アーカイブ前のアクションは引き続き処理します。');
      const cancel = s4.indexOf('「キャンセル」— 停止し、archiveしない');
      const recheck = s4.indexOf('ここでアーカイブ先を再確認します。');
      const rules = s4.indexOf('openspec instructions specs');
      const before = s4.indexOf('`lifecycle.before` があれば、同期を行うかどうかにかかわらず');
      expect(error, label).toBeGreaterThan(-1);
      expect(cancel, label).toBeGreaterThan(error);
      expect(recheck, label).toBeGreaterThan(cancel);
      expect(s4.slice(cancel, recheck), label).toContain('手順 1 で取得したアーカイブ入力を再利用します');
      expect(rules, label).toBeGreaterThan(recheck);
      expect(before, label).toBeGreaterThan(rules);
      expect(s4.slice(recheck, rules), label).toContain('同期を選択した場合のみ');
      expect(s4.slice(before), label).toContain('同期を選ばなかった場合は、同期と検証を省略して手順 5 に進みます。');
      expect(s4.indexOf('上記の仕様差分分析と取得済みspecsルールのスナップショットを渡し'), label).toBeGreaterThan(before);
      expect(s4, label).toContain('設定が無効な場合は `lifecycle.completed` も処理しません。');
    }
  });

  it('handles completed after the move, whether or not specs were synced', () => {
    for (const [label, body] of archiveBodies) {
      const s5 = step(body, 5);
      const completed = s5.indexOf(
        '移動後、`lifecycle.completed` があれば、仕様を同期したかどうかにかかわらず `lifecycle.handling` に従って一度だけ処理します。'
      );
      expect(completed, label).toBeGreaterThan(s5.indexOf('mv "<changeRoot>"'));
    }
  });
});

describe('change.archive.* in bulk-archive', () => {
  it('reads lifecycle once from the existing archive-inputs read', () => {
    for (const [label, body] of bulkBodies) {
      const s2 = step(body, 2);
      expect(body.match(/openspec instructions archive --change/g), label).toHaveLength(1);
      expect(s2, label).toContain('`lifecycle`（`before`、`completed`、`handling`）または `lifecycleError`');
      expect(s2, label).toContain('一括処理の全変更に適用されます。');
      expect(s2, label).toContain('ライフサイクルアクションなし');
    }
  });

  it('stops the batch on lifecycleError and handles before per change before sync or move', () => {
    for (const [label, body] of bulkBodies) {
      const s8 = step(body, 8);
      const error = s8.indexOf(
        '`lifecycleError` があれば、`issues` と `fix` を報告し、本仕様の書き込みや変更の移動前に一括処理を停止します。'
      );
      const before = s8.indexOf(
        '`lifecycle.before` があれば、変更ごとに `lifecycle.handling` に従って一度だけ処理します。手順 8a で同期する場合はその前、手順 8c で移動する場合は移動前に処理します。'
      );
      expect(error, label).toBeGreaterThan(-1);
      expect(before, label).toBeGreaterThan(error);
      const recheck = s8.indexOf('アーカイブ前のアクションが一時停止した場合は、この変更を書き込む前にアーカイブ先を再確認');
      const sync = s8.indexOf('a. **対象に含めた仕様差分を同期**');
      expect(recheck, label).toBeGreaterThan(before);
      expect(sync, label).toBeGreaterThan(recheck);
      expect(s8.slice(recheck, sync), label).toContain('この変更の同期も移動もせずに次へ進みます');
    }
  });

  it('handles completed once per change after its move, whether or not specs were synced', () => {
    for (const [label, body] of bulkBodies) {
      const s8 = step(body, 8);
      const completed = s8.indexOf(
        '**移動に成功した後**、`lifecycle.completed` があれば、仕様を同期したかどうかにかかわらず、この変更について `lifecycle.handling` に従って一度だけ処理します。'
      );
      expect(completed, label).toBeGreaterThan(s8.indexOf('**入れ子への移動になっていないか確認:**'));
      expect(completed, label).toBeLessThan(s8.indexOf('d. **変更ごとに結果を記録**'));
    }
  });
});
