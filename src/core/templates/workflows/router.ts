/**
 * OpenSpec の共通窓口となるルータースキル。プロジェクトの進捗や操作方法に
 * 答え、作業の依頼は担当するスキルへ振り分ける。複数の依頼は順に実行する。
 * 各ワークフローの手順は担当スキルに記載し、必要なときだけ読む補足は
 * `references/` にまとめる。
 */
import type { SkillTemplate } from '../types.js';
import { PROJECT_CONFIG_REFERENCE } from './project-config.js';
import { ROUTER_PROJECT_ROOT_GUARD } from './project-root.js';

export const ROUTER_SKILL_NAME = 'openspec';

const WHERE_THINGS_STAND = `# 現状と次の手順を確認する

進捗や次の作業について尋ねられたら、先に実際の状態を確認します。

- \`openspec list --json\` で進行中の変更提案を一覧表示します。
- \`openspec status --change "<name>" --json\` で、作成済みのアーティファクトと次に作成できるものを確認します。\`openspec status --all --json\` は全件を表示します。
- \`openspec show "<name>"\` で変更提案または仕様を表示します。
- 利用者がストアを指定した場合は、各コマンドに \`--store <id>\` を付けます。\`openspec store list --json\` でストアを一覧表示します。

現状を 1、2 文で伝え、次の手順と担当するスキルを示します。実行するか利用者に確認し、同意を得てから着手します。
`;

const ANSWERS = `# よくある質問への回答

回答にフラグを含める前に、CLI のヘルプ（\`openspec <command> --help\`）で確認します。

## ファイルの場所

- \`openspec/specs/<capability>/spec.md\`。現在の振る舞いを要件とシナリオで記述します。
- \`openspec/changes/<name>/\`。変更提案を 1 件格納します。通常は \`proposal.md\`、仕様差分の \`specs/\`、任意の \`design.md\`、\`tasks.md\` が入ります。
- \`openspec/changes/archive/\`。完了した変更提案を格納します。
- \`openspec/config.yaml\`。プロジェクトのスキーマ、ワークフローの指針、リンクするプリセットを設定します。

## 状態の確認

- 進行中の変更提案は \`openspec list\`、仕様は \`openspec list --specs\` で一覧表示します。
- 変更提案の進捗は \`openspec status --change "<name>"\` で確認します。
- 変更提案や仕様の内容は \`openspec show "<name>"\` で表示します。
- ファイルの形式は \`openspec validate "<name>"\` で検証します。まとめて検証するには \`openspec validate --all\` を使います。
- 全体をダッシュボードで見るには \`openspec view\` を実行します。

## セットアップ

- プロジェクトの初期化やエージェントの追加には \`openspec init\` を実行します。
- 導入するスキルは \`openspec config profile\` で選択し、各プロジェクトで \`openspec update\` を実行します。
- OpenSpec のアップグレード後にスキルを更新するには \`openspec update\` を実行します。
- アーティファクトのワークフローを確認・変更するには、\`openspec schemas\` でスキーマを一覧表示し、\`openspec templates\` で各アーティファクトのテンプレートの場所を確認します。
- 複数のプロジェクトで同じ設定を使うには、プリセットとして共有します。

### チェックとアクションを設定する

プロジェクトまたは選択したストアの \`openspec/config.yaml\` に \`lifecycle\` を設定します。\`actions\` にアクションごとの \`instructions\` を定義します。\`title\` と \`description\` は任意です。\`triggers\` に \`on\`、\`action\`（アクション ID）、\`mode\` を指定します。

アクションを実行したい時点に合わせて \`on\` を選びます。変更の作成には \`change.create.before\` または \`change.create.completed\`、実装には \`change.apply.before\` または \`change.apply.completed\`、アーカイブには \`change.archive.before\` または \`change.archive.completed\` を使います。作成完了時のアクションは最初の計画アーティファクトを書く前に処理されます。自動実行する場合は \`auto\`、実行前に確認する場合は \`suggest\` を指定します。

既存のアクションとトリガーを保持します。編集前に設定案を利用者に確認し、設定後に \`openspec lifecycle actions\` で検証します。ストアを選択した場合は \`--store <id>\` を追加します。

## ストア

ストアは、このマシンに登録された独立した OpenSpec リポジトリです。仕様をコードの外に置くときに使います。コマンド一覧は \`openspec store --help\` で確認します。多くのコマンドでは \`--store <id>\` を指定して、現在のプロジェクトに代えてストアで作業できます。

## 問題が起きた場合

- \`openspec doctor\` を実行し、診断を確認します。
- メンテナーに連絡するときは、文面について利用者の同意を得てから \`openspec feedback "<message>"\` を実行します。
`;

export function getRouterSkillTemplate(): SkillTemplate {
  return {
    name: ROUTER_SKILL_NAME,
    description: 'OpenSpec に関する質問と操作の共通窓口。openspec/config.yaml を編集するときは、ルール 1 つの変更でもこのスキルを使います。スキルを指定せずに OpenSpec の作業を依頼された場合、操作方法や変更提案の進捗、次の手順を尋ねられた場合、複数の手順をまとめて依頼された場合に使います。利用者が「openspec」と指定し、より具体的な OpenSpec スキルが当てはまらない場合にも使います。',
    instructions: `OpenSpec は、利用者とコーディングエージェントがソフトウェアの振る舞いについて合意し、その内容を仕様にまとめ、コードの変更に合わせて仕様を更新するためのツールです。変更は仕様差分として計画し、コードを書く前にレビューします。実装を終えたら、仕様差分を本仕様へ統合します。

依頼に合った参照資料またはワークフロースキルを使います。

**OpenSpec の構成**

- \`openspec/specs/\` には、システムの現在の振る舞いを記述した仕様があります。
- \`openspec/changes/<name>/\` には、変更 1 件分の提案、仕様差分、設計、タスクがあります。
- 通常は探索（任意）、提案、適用、検証（任意）、アーカイブの順に進めます。アーカイブは仕様を更新し、変更提案を \`openspec/changes/archive/\` へ移します。

${ROUTER_PROJECT_ROOT_GUARD}

**該当する参照資料を読む**

- 進捗や次の手順 → \`references/where-things-stand.md\`
- \`openspec/config.yaml\` または \`config.yml\` にプロジェクトの指針を記載・編集する場合 → \`references/project-config.md\`
- 一般的なヘルプ、セットアップ、ライフサイクルアクション、トラブルシューティング → \`references/answers.md\`

**担当スキルを選ぶ**

作業を依頼されたら、該当する行のスキルを呼び出し、その手順に従います。

| 利用者の目的 | 使うスキル |
|---|---|
| 実装する内容を決める前に、アイデアや課題を検討する | \`/opsx:explore\` |
| 実装する内容を伝え、提案・仕様・設計・タスクをまとめて作成する | \`/opsx:propose\` |
| 変更提案を開始し、アーティファクトを 1 つずつ作る | \`/opsx:new\` |
| 変更提案の次のアーティファクトを作る | \`/opsx:continue\` |
| 変更提案の残りのアーティファクトを一度に作る | \`/opsx:ff\` |
| 既存の変更提案の計画を修正する | \`/opsx:update\` |
| 変更提案のタスクを実装する | \`/opsx:apply\` |
| アーカイブ前に、コードを変更提案と照合する | \`/opsx:verify\` |
| 変更提案を進行中のまま、本仕様を更新する | \`/opsx:sync\` |
| 完了した変更提案をアーカイブする | \`/opsx:archive\` |
| 完了した複数の変更提案をアーカイブする | \`/opsx:bulk-archive\` |
| 案内を受けながら OpenSpec を初めて使う | \`/opsx:onboard\` |

- 複数の行に当てはまる場合は、選択肢を示してどれを指すか確認します。
- 必要なスキルが使えない場合は、その手順で停止します。追加するスキルを伝え、\`openspec config profile\`、続けて \`openspec update\` を実行するよう案内します。利用者が明示的に代替手段を求めた場合に限り、別のワークフローを使います。

**複数の手順をまとめて依頼された場合**

「この変更を実装してからアーカイブして」のように複数の手順を依頼された場合は、スキルを 1 つずつ順に実行します。各スキルの指示に従い、完了してから次へ進みます。利用者の入力が必要な場合や必要なスキルが使えない場合は、その手順で停止し、残りの作業を説明します。後の手順で使えないスキルがあると分かっていれば、開始前に伝えます。`,
    references: {
      'answers.md': ANSWERS,
      'project-config.md': PROJECT_CONFIG_REFERENCE,
      'where-things-stand.md': WHERE_THINGS_STAND,
    },
    license: 'MIT',
    compatibility: 'openspec CLI が必要です。',
    metadata: { author: 'openspec', version: '1.0' },
  };
}
