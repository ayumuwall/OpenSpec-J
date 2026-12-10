import { describe, it, expect } from 'vitest';
import {
  getApplyChangeSkillTemplate,
  getOpsxApplyCommandTemplate,
} from '../../../src/core/templates/workflows/apply-change.js';
import {
  getOpsxVerifyCommandTemplate,
  getVerifyChangeSkillTemplate,
} from '../../../src/core/templates/workflows/verify-change.js';

/** The text of one numbered step, up to the next numbered step. */
function step(body: string, n: number): string {
  const start = body.indexOf(`\n${n}. **`);
  expect(start, `step ${n} exists`).toBeGreaterThan(-1);
  const end = body.indexOf(`\n${n + 1}. **`, start);
  return body.slice(start, end === -1 ? body.indexOf('\n**実装時の出力', start) : end);
}

const applyBodies: Array<[string, string]> = [
  ['apply skill', getApplyChangeSkillTemplate().instructions],
  ['apply command', getOpsxApplyCommandTemplate().content],
];

describe('apply lifecycle checkpoints', () => {
  it('reads lifecycle only from the Step 3 apply read, with no extra CLI call', () => {
    for (const [label, body] of applyBodies) {
      expect(body, label).not.toMatch(/```bash\n\s*openspec lifecycle actions/);
      expect(body, label).toContain('`openspec lifecycle actions` は実行しない');
      const s3 = step(body, 3);
      expect(s3, label).toContain('`lifecycle`（`before`、`completed`、`handling`）または `lifecycleError`');
      expect(s3, label).toContain('古い CLI はどちらも返しません。両方ともなければ、以下のライフサイクル処理はすべて省略します。');
    }
  });

  it('skips both checkpoints when blocked', () => {
    for (const [label, body] of applyBodies) {
      expect(step(body, 3), label).toMatch(/state: "blocked"` の場合: メッセージを表示し、実装を一時停止します。ライフサイクルアクションは処理しません。/);
      expect(body, label).toContain('ブロック中や一時停止中はどちらも処理しない');
    }
  });

  it('on an already complete change, skips before and reads contextFiles before completed', () => {
    for (const [label, body] of applyBodies) {
      const allDone = step(body, 3).split('\n').find((line) => line.includes('state: "all_done"'));
      expect(allDone, label).toBeDefined();
      expect(allDone, label).toContain('`lifecycle.before` は省略します');
      expect(allDone, label).toContain(
        '`lifecycle.completed` があれば、`contextFiles` の全ファイルを先に読み、`lifecycle.handling` に従って処理します。'
      );
      expect(allDone, label).toContain('`lifecycleError` があれば報告して終了します。');
    }
  });

  it('handles before once after context files and before edits, and stops on lifecycleError', () => {
    for (const [label, body] of applyBodies) {
      const s4 = step(body, 4);
      const readContext = s4.indexOf('`contextFiles` の下にリストされているすべてのファイル パスを読み取ります');
      const before = s4.indexOf('実装の開始または再開時に一度、編集を始める前に次を行います。');
      expect(readContext, label).toBeGreaterThan(-1);
      expect(before, label).toBeGreaterThan(readContext);
      expect(s4, label).toContain(
        '`lifecycleError` があれば、`issues` と `fix` を報告し、何も編集せずに停止します。'
      );
      expect(s4, label).toContain('`lifecycle.before` があれば、`lifecycle.handling` に従って処理します。');
    }
  });

  it('ignores lifecycle on task-loop reruns', () => {
    for (const [label, body] of applyBodies) {
      expect(step(body, 6), label).toContain(
        '適用手順を再取得したときは `lifecycle` と `lifecycleError` を無視します。ライフサイクルアクションには手順 3 の応答だけを使います。'
      );
    }
  });

  it('handles completed when Apply finishes on tracked or untracked schemas, never on pause', () => {
    for (const [label, body] of applyBodies) {
      const s7 = step(body, 7);
      const allDone = s7.split('\n').find((line) => line.includes('すべて完了した場合'));
      const paused = s7.split('\n').find((line) => line.includes('一時停止した場合'));
      expect(allDone, label).toContain('タスクを追跡するスキーマでは最新の apply の応答が `state: "all_done"`');
      expect(allDone, label).toContain('追跡しないスキーマでは中断せずに実装を終えた場合');
      expect(allDone, label).toContain(
        '手順 3 の `lifecycle.completed` があれば `lifecycle.handling` に従って一度処理します'
      );
      expect(allDone, label).toContain('`lifecycleError` があれば、報告して終了します。');
      expect(paused, label).toContain('`lifecycle.completed` は処理しません。');
    }
  });

  it('leaves action behavior to the action instructions', () => {
    for (const [label, body] of applyBodies) {
      expect(body, label).toContain('入力を待つかどうかを含め、アクションの内容は各アクションの `instructions` に従う');
    }
  });
});

describe('verify ignores apply lifecycle fields', () => {
  it('tells both verify surfaces to ignore lifecycle and lifecycleError', () => {
    for (const [label, body] of [
      ['verify skill', getVerifyChangeSkillTemplate().instructions],
      ['verify command', getOpsxVerifyCommandTemplate().content],
    ] as const) {
      const s3 = step(body, 3);
      expect(s3, label).toContain('openspec instructions apply --change "<name>" --json');
      expect(s3, label).toContain(
        'この応答の `lifecycle` と `lifecycleError` は無視します。Verify では Apply のライフサイクルアクションを実行しません。'
      );
    }
  });
});
