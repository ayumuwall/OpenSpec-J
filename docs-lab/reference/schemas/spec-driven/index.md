# spec-driven

> 既定ワークフローのアーティファクト、その順序、形式、作成される変更フォルダ。

`spec-driven`は OpenSpec 組み込みの既定スキーマです。設定するフィールドは[schema.yaml](../schema-yaml.md)で定義します。

## アーティファクト

このワークフローは 4 つのアーティファクトを作成します。

| アーティファクト               | ファイル                                                  | 目的               |
| ------------------------------ | --------------------------------------------------------- | ------------------ |
| [`proposal`](#proposalmd)      | `proposal.md`                                             | 変更が必要な理由   |
| [`specs`](#delta-specs-specmd) | `specs/<capability-path>/spec.md`、機能ごとに 1 つ | 変わる振る舞い     |
| [`design`](#designmd)          | `design.md`                                               | 実装方法           |
| [`tasks`](#tasksmd)            | `tasks.md`                                                | 実装チェックリスト |

## 作成順序

```text
             ┌─ specs ──┐
proposal ────┤          ├── tasks ── apply
             └─ design ─┘
```

最初に proposal を作成します。次に specs と design をどちらの順序でも作成でき、tasks にはその両方が必要です。`tasks.md`ができると実装（[apply](#apply)）を開始できます。

次の 2 つのアーティファクトは省略できます。

- **`design`**：[作成条件](#designmd)に 1 つも該当しない場合、エージェントは省略して`tasks`を作成します。
- **`specs`**：変更の`.openspec.yaml`へ[`skip_specs: true`](../../configuration/change-metadata.md#skip_specs)を設定します。

## 変更フォルダの例

`add-user-auth`という変更です。すべてのアーティファクトを作成しています。

```text
openspec/changes/add-user-auth/
├── .openspec.yaml      変更作成時に書き込む変更メタデータ
├── proposal.md
├── specs/
│   └── user-auth/
│       └── spec.md     機能ごとに 1 つのデルタ仕様
├── design.md
└── tasks.md
```

## proposal.md

変更が必要な理由を明確にします。

### 構造

エージェントが出力形式として受け取るテンプレート（[templates/proposal.md](https://github.com/ayumuwall/OpenSpec-J/blob/main/schemas/spec-driven/templates/proposal.md)）：

```md
# Proposal

## Why

<!-- どのような問題を解決するのか、なぜ今この変更が必要なのかを説明してください。 -->

## What Changes

<!-- 追加、変更、削除する機能を具体的に説明してください。 -->

## Capabilities

### New Capabilities
<!-- 追加する機能を列挙してください。将来、関連する要件が増えてもまとめて管理できるように、
     一連の振る舞いを表す名前を付けてください。実装タスクや提案の節の名前、何でも含められる曖昧な名前は避けてください。
     プロジェクトの既存の仕様構成に従い、新しく追加するパスの各階層の名前は
     kebab-case にします（例: user-auth または identity/user-auth）。機能ごとに
     specs/<capability-path>/spec.md を作成します。 -->
- `<capability-path>`: <この機能が対象にする内容の簡潔な説明>

### Modified Capabilities
<!-- 要件（REQUIREMENTS）が変わる既存機能（実装のみの変更なら不要）。
     仕様レベルの振る舞いが変わる場合だけ記載してください。各項目には仕様差分ファイルが必要です。
     openspec/specs/ 内の既存パスを正確に使用します。要件変更がなければ空にしてください。
     機能の追加や変更が一切ない場合（純粋なリファクタリング、ツール、文書）は
     .openspec.yaml に `skip_specs: true` を設定する必要があります。指定を省略すると、
     仕様差分のない変更は openspec validate で拒否されます。検証を通すためだけに
     要件を作らないでください。 -->
- `<existing-capability-path>`: <変更する要件>

## Impact

<!-- 影響するコード、API、依存関係、システム -->
```

### 指示

このアーティファクトの作成時にエージェントへ送る指示（[schema.yaml](https://github.com/ayumuwall/OpenSpec-J/blob/main/schemas/spec-driven/schema.yaml)）：

```md
この変更が必要な理由を説明する提案を作成する。

セクション:
- **Why**: 課題や改善の余地を1〜2文で示す。どの問題を、なぜ今解決するのか。
- **What Changes**: 変更の箇条書き。新機能、変更、削除を具体的に示す。破壊的変更には **BREAKING** を付ける。
- **Capabilities**: 作成または変更する仕様を特定する:
  - **New Capabilities**: 導入する機能を列挙する。各項目は `specs/<capability-path>/spec.md` になる。機能名は、この変更の作業（例: `add-login-endpoint`）ではなく、長く使うシステムの振る舞い（例: `user-auth`）を表すものにする。将来、関連する要件が増えてもまとめて管理できるように、機能の範囲を決める。何でも含められる曖昧な名前は避ける。新しく追加するパスの各階層の名前は kebab-case にし（例: `user-auth` または `identity/user-auth`）、プロジェクトの既存の仕様構成に従う。
  - **Modified Capabilities**: 要件（REQUIREMENTS）が変わる既存機能を列挙する。仕様で定めた振る舞いが変わる場合に限り、実装だけの変更は含めない。各項目には仕様差分ファイルが必要。`openspec/specs/` 内の既存パスを正確に使い、要件変更がなければ空にする。
- **Impact**: 影響するコード、API、依存関係、システム。

重要: Capabilities セクションは必須。ここで、提案に基づいて作成・変更する仕様を確定する。
記入前に `openspec list --specs` でプロジェクトの機能一覧を調べ、関連しそうな仕様を
`openspec show "<spec-id>" --type spec --json --no-scenarios` で確認する。
仕様ファイル全体をコンテキストに取り込まず、機能の目的と要件本文を取得できる。
登録済みの独立ストアを使う場合だけ、両コマンドに `--store "<id>"` を付ける。
`--type spec` は省略しない。同名の変更と仕様があると、対象が曖昧というエラーになる。
`--specs` のない `openspec list` は進行中の変更一覧であり、既存の対応範囲は分からない。
似た名前の機能を新設せず、既存機能の正確なパスを再利用する。
シナリオを除いた読み取りは概要の確認に限る。既存の対応範囲や変更内容を判断する前に、
`openspec show "<spec-id>" --type spec` で関連仕様をシナリオも含めて全文読み取る
（`--store` の指定条件は同じ）。
ここに書いた各機能には対応する仕様ファイルが必要になる。

すべての変更は、1つ以上の機能（新規または変更）を宣言するか、仕様を明示的に
対象外にする必要がある。仕様差分が0件の場合、変更の `.openspec.yaml` に
`skip_specs: true` がなければ `openspec validate` は拒否する。
`skip_specs: true` は仕様レベルの振る舞いが変わらない場合（純粋な
リファクタリング、ツール、文書）だけ使う。検証を通すためだけに要件を作らない。

簡潔に（1〜2 ページ）。「なぜ（why）」に集中し、「どう実装するか」は design.md に書く。

この提案に基づいて specs / design / tasks を作成する。
```

## Delta specs (spec.md)

変わる振る舞いを定義します。proposal に列挙した機能ごとに 1 つのデルタ仕様を作成します。

各仕様差分は、機能フォルダ内の`spec.md`に記述します。`specs/user-auth.md`など、`specs/`配下の別のファイルに書いた差分セクションは archive がマージしないため、`openspec validate`と`openspec archive`が拒否します。

### 構造

エージェントが出力形式として受け取るテンプレート（[templates/spec.md](https://github.com/ayumuwall/OpenSpec-J/blob/main/schemas/spec-driven/templates/spec.md)）：

```md
# Spec Delta

## Purpose
<!-- 新しい機能の場合のみ: この機能の目的を1〜2文（50文字以上）で記述します。既存の機能では、このセクションを削除してください。 -->

## ADDED Requirements

### Requirement: <!-- 要件名 -->
<!-- 要件の説明 -->

#### Scenario: <!-- シナリオ名 -->
- **WHEN** <!-- 条件 -->
- **THEN** <!-- 期待結果 -->
```

### 指示

このアーティファクトの作成時にエージェントへ送る指示（[schema.yaml](https://github.com/ayumuwall/OpenSpec-J/blob/main/schemas/spec-driven/schema.yaml)）：

````md
システムが何をするか（WHAT）を定義する仕様ファイルを作成する。

仕様には、システムが保証する振る舞いを記述する。実装計画は含めない。

適切な内容:
- ユーザーや下流システムが依存する観測可能な振る舞い
- 入力、出力、エラー条件
- 外部制約（セキュリティ、プライバシー、信頼性、互換性）
- テストまたは明示的に検証できるシナリオ

含めない内容:
- 内部のクラス名・関数名
- ライブラリやフレームワークの選択
- 段階的な実装詳細
- 詳細な実行計画（design.md または tasks.md に書く）

実装を変えても外部から見える振る舞いが変わらないなら、仕様には含めない。

proposal の Capabilities セクションに列挙された機能ごとに、仕様ファイルを1つ作成する。
`<capability-path>` は `specs/` からの相対仕様ディレクトリ（例: `user-auth` または
`identity/user-auth`）。完全なパスを維持する:
- 新機能: proposal の `specs/<capability-path>/spec.md` に記載したパスをそのまま使う。proposal で新しく追加するパスの各階層の名前は kebab-case にする。プロジェクトの既存構成に従い、フラットな構成なら新しいドメイン階層を加えない。
- 変更機能: `specs/<capability-path>/spec.md` に仕様差分を作成するとき、`openspec/specs/<capability-path>/` の既存パスを正確に使う。仕様差分を書く前に `openspec list --specs` でパスを確認し、登録済みの独立ストアを使う場合だけ `--store "<id>"` を付ける。誤記したパスや架空のパスは、意図した機能ではなく存在しない機能を指してしまう。機能を移動・改名しない。

仕様ファイルは1つずつ書く。利用者に進捗を伝え、中断しても保存済みのファイルが残るようにする。
- 書き始める前に、proposal の機能一覧と既存の `specs/<capability-path>/spec.md` を比較し、ファイルがない最初の機能から始める。利用者の依頼がない限り、既存ファイルを書き直さない。
- 各ファイルを書く前に、どの機能を書くかを1行で伝える。
- 各ファイルは下書きができ次第保存する。最初のファイルを書く前にすべてのファイルを計画しない。
- proposal に列挙したすべての機能のファイルが揃ったら終了する。

`.openspec.yaml` に `skip_specs: true`（仕様レベルの振る舞い変更なし）が
設定されていない限り、少なくとも1つの仕様ファイルが必要である。
この指定がない仕様差分ゼロの変更は `openspec validate` で拒否される。
proposal に機能の記載がなく、skip_specs も設定されていない場合は、先に proposal を見直す。

差分操作（## 見出しを使用）:
- **ADDED Requirements**: 新しい機能
- **MODIFIED Requirements**: 振る舞いの変更 - 変更後の要件を必ず全文記載する
- **REMOVED Requirements**: 廃止機能 - **Reason** と **Migration** を必ず記載
- **RENAMED Requirements**: 名称変更のみ - FROM:/TO: 形式

書式ルール:
- 各要件: `### Requirement: <name>` の後に本文を書く
- 規範要件は SHALL/MUST を使う（SHOULD/MAY は避ける）
- 語尾は「〜しなければならない。(SHALL)」の形式に揃える。文中に SHALL/MUST を挿入しない。
- 各シナリオ: `#### Scenario: <name>` を WHEN/THEN 形式で書く
- **CRITICAL**: シナリオの見出しには必ず `#` を4つ並べる（`####`）。3つにしたり箇条書きにしたりすると、エラーが表示されないままシナリオとして認識されなくなる。
- すべての要件は少なくとも 1 つのシナリオを持つ。
- すべてのシナリオに WHEN/GIVEN ステップ（きっかけ）と THEN ステップ（結果）を含める。AND 行だけ、または通常の文章だけでもシナリオとして数えるが、`openspec validate` は警告する。通常の検証は成功するが、`openspec validate --strict` は失敗する。
- 各要件の説明（`### Requirement:` から最初のシナリオまでの本文）は500文字以内にする。`openspec validate` は、ADDED 要件と本仕様の長すぎる説明を警告する。通常の検証は成功するが、`openspec validate --strict` は失敗する。新規要件は1つの振る舞いを記述し、例や例外条件はシナリオへ移す。複数の振る舞いを含む要件は、それぞれにシナリオを持つ別の `### Requirement:` ブロックへ分ける。MODIFIED では既存の要件ブロック全体を維持し、文字数だけを理由に分割・削減・書き直しをしない。既存の長い要件を分割するのは、利用者から依頼された場合に、そのための変更でだけ行う。MODIFIED では見出しとすべてのシナリオを残し、意味を変えずに説明を1つの振る舞いへ絞る。取り除いた各振る舞いは、それぞれにシナリオを持つ ADDED 要件として追加する。

新機能の場合だけ、仕様差分の最初のセクションを `## Purpose` にする。機能の目的を1〜2文（50文字以上。
`openspec validate --strict` では短すぎると報告される）で説明する。アーカイブ時に作成する本仕様へコピーされる。
ない場合は、新しい本仕様に `TBD ... Update Purpose after archive` のプレースホルダーが残り、手動で記入する必要がある。
既存機能の仕様差分には `## Purpose` を加えない。その仕様には既に存在し、差分側は無視される。既存機能の Purpose（残った `TBD` プレースホルダーを含む）を変更する場合は、`<planningHome.root>/openspec/specs/<capability-path>/spec.md` を直接編集する。`planningHome.root` は `openspec instructions ... --json` の応答から取得する。変更が `--store`、プロジェクトの `store:` ポインター、グローバル既定ストアのいずれでストアに置かれていても正しいルートへ解決され、そうでなければ現在のリポジトリを指すため、必ずこの値を使う。どちらの場合かを推測しない。

MODIFIED 要件の手順:
1. `<planningHome.root>/openspec/specs/<capability-path>/spec.md`（上記と同じストア対応ルート）から既存の要件を見つける
2. 要件ブロック全体（`### Requirement:` からすべてのシナリオまで）をコピーする
3. `## MODIFIED Requirements` の下へ貼り付け、新しい振る舞いを反映するよう編集する
4. 見出しテキストが正確に一致することを確認する（空白は区別しない）

よくある落とし穴: MODIFIED で部分的に書くとアーカイブ時に詳細が失われる。
既存の振る舞いを変えずに追加するなら ADDED を使う。

例（新しい機能なので、最初のセクションは `## Purpose`）:
```
# Spec Delta

## Purpose

ユーザーがこの製品からデータをエクスポートし、ほかのシステムでも利用できる形式で保存できるようにする。

## ADDED Requirements

### Requirement: ユーザーはデータをエクスポートできる
システムはユーザーが CSV 形式でデータをエクスポートできるようにしなければならない。(SHALL)

#### Scenario: エクスポート成功
- **WHEN** ユーザーが「エクスポート」ボタンをクリックする
- **THEN** システムは全ユーザーデータを含む CSV ファイルをダウンロードする

## REMOVED Requirements

### Requirement: 旧エクスポート
**Reason**: 新しいエクスポートシステムに置き換え
**Migration**: /api/v2/export の新しいエクスポートエンドポイントを使用
```

仕様はテスト可能にすること。各シナリオはテストケースとして使える。
````

## design.md

変更の実装方法を説明します。必要な変更でだけ作成します。

### 構造

エージェントが出力形式として受け取るテンプレート（[templates/design.md](https://github.com/ayumuwall/OpenSpec-J/blob/main/schemas/spec-driven/templates/design.md)）：

```md
# Design

## Context

<!-- 設計方針を決める際の前提となる現状と制約。動機は proposal.md を参照し、ここでは繰り返さない -->

## Goals / Non-Goals

**Goals:**
<!-- この設計で達成したいこと -->

**Non-Goals:**
<!-- この設計で明示的に対象外とすること -->

## Decisions

<!-- 主要な設計判断、その理由、検討した代替案 -->

## Risks / Trade-offs

<!-- 既知のリスクとトレードオフ -->
```

### 指示

このアーティファクトの作成時にエージェントへ送る指示（[schema.yaml](https://github.com/ayumuwall/OpenSpec-J/blob/main/schemas/spec-driven/schema.yaml)）：

```md
変更をどう実装するか（HOW）を説明する設計ドキュメントを作成する。

design.md を作成する条件（該当する場合のみ作成）:
- 横断的変更（複数サービス/モジュール）または新しいアーキテクチャパターン
- 新しい外部依存、または大きなデータモデル変更
- セキュリティ、パフォーマンス、移行の複雑さ
- 実装前に技術的な判断で解消すべき不明点

セクション:
- **Context**: 設計方針の説明に必要な現状と制約だけを書く。変更の動機は proposal を参照する
- **Goals / Non-Goals**: 設計で扱う範囲と対象外の範囲を示す。proposal に記載した変更範囲は繰り返さない
- **Decisions**: 主要な技術判断と理由（なぜ Y より X を選んだのか）。各判断に代替案の検討も含める。
- **Risks / Trade-offs**: 既知の制約や失敗しうる点。形式: [Risk] → Mitigation
- **Migration Plan**: デプロイ手順、ロールバック戦略（該当する場合）
- **Open Questions**: specs、アプローチ、タスク分解を変えず後で安全に回答できる未決事項。なければ省略

Open Questions には、後で決めても支障のない事項だけを記載する。今必要な判断を先送りしない。
仕様や設計方針、タスクの分け方に影響する疑問は、推測せずその場でユーザーに確認する。

行ごとの実装詳細ではなく、アーキテクチャと方針に集中する。
変更の理由と内容は proposal に、実装方法は design に記載する。要件は specs を参照し、重複して記載しない。

良い設計ドキュメントは技術判断の「なぜ」を説明する。
```

## tasks.md

実装を確認可能なタスクへ分割します。[apply](#apply)はこのファイルで進捗を追跡します。

### 構造

エージェントが出力形式として受け取るテンプレート（[templates/tasks.md](https://github.com/ayumuwall/OpenSpec-J/blob/main/schemas/spec-driven/templates/tasks.md)）：

```md
# Tasks

## 1. <!-- タスクグループ名 -->

- [ ] 1.1 <!-- タスク内容 -->
- [ ] 1.2 <!-- タスク内容 -->

## 2. <!-- タスクグループ名 -->

- [ ] 2.1 <!-- タスク内容 -->
- [ ] 2.2 <!-- タスク内容 -->
```

### 指示

このアーティファクトの作成時にエージェントへ送る指示（[schema.yaml](https://github.com/ayumuwall/OpenSpec-J/blob/main/schemas/spec-driven/schema.yaml)）：

````md
実装作業を分解したタスクリストを作成する。

タスクを書く前に design.md の Open Questions を確認する。実装内容を変える問いがあれば、
推測でタスクに含めず、先にユーザーと相談して解決する。

**IMPORTANT: 追跡対象のタスクでは下記テンプレートに従う。** apply フェーズは
チェックボックス形式を解析して進捗を追跡する。中身が `x` だけなら、大文字・小文字や
空白の有無にかかわらず完了とみなすため、`- [ x]` も完了になる。それ以外のマーカーは、
`- [~]`、`- [-]`、空の `- []` を含め、すべて未完了として扱う。
チェックボックスのない行は追跡しない。

ガイドライン:
- 関連する追跡対象タスクを ## 番号付き見出し配下にまとめる
- 各追跡対象タスクは必ずチェックボックス: `- [ ] X.Y タスク内容`
- 各タスクは1回のセッションで完了できる範囲に収める
- 依存順に並べる（最初にやるべきものから）
- アーカイブ前に完了できる実装と検証の作業を追跡する。依頼されたワークフローにアーカイブや、アーカイブ後にしか行えない作業が含まれる場合は、tasks.md の末尾に任意の `## Workflow follow-up` 節を設け、通常の箇条書きで残す。これらは追跡対象のタスク進捗に含めない参考情報となる。
- 各タスクのチェックボックス説明には、完了を確認する方法（テスト、コマンド、観察可能な振る舞い、納品物）を必ず含める。複数の実装タスクにまたがる統合・システム動作を確認する場合だけ、独立した検証タスクを使う。
- 各タスクグループで、その作業に必要なテストとドキュメントを必ず揃える。
  テストやドキュメントを最後のグループにまとめない。後のグループで初めて前の
  グループの作業を検証すると、失敗の影響がその間のすべてのグループに及び、
  手戻りが発生する。ひな形作成や依存関係のセットアップなど、どちらも不要な
  グループには追加しない。最後のグループは統合確認だけに使い、前のグループで
  対応すべきテストやドキュメントを持ち越さない。

例:
```
# Tasks

## 1. セットアップ

- [ ] 1.1 新しいモジュール構成を作成し、期待するファイルが存在することを確認
- [ ] 1.2 package.json に依存関係を追加し、パッケージのインストールが成功することを確認

## 2. コア実装

- [ ] 2.1 データエクスポート関数を実装し、エクスポートテストの成功を確認
- [ ] 2.2 CSV 変換ユーティリティを追加し、引用符と区切り文字が単体テストで網羅されることを確認
- [ ] 2.3 docs/export.md にエクスポート API を文書化し、記載したコマンドがそのまま実行できることを確認
```

必要に応じて、後続のワークフローを通常の箇条書きで追加する。例:
```
## Workflow follow-up

- プロジェクトのレビュー要件を満たしてから変更をアーカイブする。
- アーカイブ結果を検証する。
```

何を作るかは specs、どう作るかは design を参照する。
````

## Apply

計画から実装への引き継ぎです。Apply は`tasks.md`を進めるフェーズであり、アーティファクトではありません。

- **開始**：`tasks.md`が存在し、1 つ以上のタスクが記載されている。
- **追跡**：`tasks.md`内のチェックボックス。チェックした項目が進捗記録になります。
- **終了**：すべてのチェックボックスがチェック済み。OpenSpec は変更のアーカイブを提案します。

### 設定

apply 設定（[schema.yaml](https://github.com/ayumuwall/OpenSpec-J/blob/main/schemas/spec-driven/schema.yaml)）：

```yaml
apply:
  requires: [tasks]
  tracks: tasks.md
  # instruction: 下記に表示
```

### 指示

実装開始時にエージェントへ送る指示（[schema.yaml](https://github.com/ayumuwall/OpenSpec-J/blob/main/schemas/spec-driven/schema.yaml)）：

```md
コンテキストファイルを読み、未完了タスクを進め、タスクが終わるたびに完了の印を付ける。
ブロッカーや不明点があれば一旦止めて確認する。
```

## schema.yaml

完全な[schema.yaml](https://github.com/ayumuwall/OpenSpec-J/blob/main/schemas/spec-driven/schema.yaml)です。指示本文は省略し、各節で全文を示しています。

```yaml
name: spec-driven
version: 1
description: OpenSpec の既定ワークフロー - proposal → specs → design → tasks
artifacts:
  - id: proposal
    generates: proposal.md
    description: 変更の理由と概要をまとめる提案
    template: proposal.md
    # instruction: 上記 proposal.md に全文を表示
    requires: []

  - id: specs
    generates: "specs/**/*.md"
    description: 変更の詳細仕様
    template: spec.md
    # instruction: 上記「デルタ仕様」に全文を表示
    requires:
      - proposal

  - id: design
    generates: design.md
    description: 実装詳細を含む技術設計ドキュメント
    template: design.md
    # instruction: 上記 design.md に全文を表示
    requires:
      - proposal

  - id: tasks
    generates: tasks.md
    description: 進捗追跡できる実装チェックリスト
    template: tasks.md
    # instruction: 上記 tasks.md に全文を表示
    requires:
      - specs
      - design

apply:
  requires: [tasks]
  tracks: tasks.md
  # instruction: 上記 Apply に全文を表示
```
