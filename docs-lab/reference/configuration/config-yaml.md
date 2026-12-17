# プロジェクト設定（config.yaml）

> openspec/config.yaml の全フィールド。このプロジェクトの計画で使うスキーマ、コンテキスト、ルールを設定する。

## 場所

各 OpenSpec プロジェクトは、プロジェクトルートの`openspec/config.yaml`に設定ファイルを置きます。

## フィールド

| キー         | 型                                         | 必須   | 動作                                                           |
| ------------ | ------------------------------------------ | ------ | -------------------------------------------------------------- |
| `schema`     | 文字列                                     | はい   | このプロジェクトの変更が従うワークフロースキーマです           |
| `context`    | 文字列                                     | いいえ | すべてのアーティファクト、apply、archive へ渡します                     |
| `rules`      | アーティファクト ID と文字列リストのマップ | いいえ | 1 つのアーティファクトの組み込みガイダンスへ追加するルールです |
| `operations` | 操作とガイダンスリストのマップ             | いいえ | apply と archive の作業に使う補足ガイダンスです                |
| `store`      | 文字列またはマップ                           | いいえ | `openspec/`に設定しかない場合に使う代替 OpenSpec ルートです    |
| `references` | リスト                                     | いいえ | 指示へ仕様索引を追加するストアです                             |
| `skillsScope` | 文字列：`project` | いいえ | チームで OpenSpec スキルをこのリポジトリに保持します |
| `lifecycle` | マップ（`actions`、`triggers`） | いいえ | ワークフローのフックに割り当てるエージェントのアクションです |
| `presets` | リスト | いいえ | このプロジェクトの変更で使えるプリセットです |

各フィールドを個別に検証し、不正な値は警告を表示して除外します。

ただし、[`lifecycle`](#validation) と [`presets`](#presets) の 2 項目は厳密に検証します。

- **`specs/` または `changes/` がある構成**：読み取れないファイルや不正な YAML は警告を表示して無視します。ただし `openspec validate` は、CI で検出できるよう終了コード1で終了します。
- **設定しかないディレクトリからルートを探索する場合**：設定を読み取り・解析できないとルート解決が先に失敗し、通常のコマンドも終了コード1で終了します。診断コードは [CLI リファレンス](../cli.md#openspec-validate)を参照してください。

各フィールドに書く内容は[プロジェクト設定](../../customize/project-config.md)を参照してください。

### schema

このプロジェクトのすべての変更が従うワークフロースキーマです。有効な値は`spec-driven`またはプロジェクトで定義したスキーマ名です。利用可能なスキーマ名は[`openspec schemas`](../cli.md#openspec-schemas)で一覧表示できます。

### context

すべてのアーティファクトの指示へ挿入し、apply と archive にも渡す自由記述です。上限は 50 KB で、それを超える値は警告を表示して無視します。

### rules

1 つのアーティファクトへ追加するルールです。スキーマの組み込みガイダンスへ追加されます。

```yaml
rules:
  proposal:
    - proposal は 500 語以内にする
```

アーティファクト ID は組み込みの名前に限定されません。カスタムスキーマのアーティファクトもキーにできます。

### operations

apply と archive の進め方に関する補足ガイダンスです。アーティファクトのルールとは別に指定します。

```yaml
operations:
  apply:
    guidance:
      - テストの要約は簡潔にする
```

読み取られるのは`apply`と`archive`だけです。

### store

OpenSpec ルートとして使うストア ID です。この`openspec/`ディレクトリに設定しかなく、`specs/`も`changes/`もない場合だけ参照します。上書きではなく代替値です。完全な優先順位は[ルート解決](../../multi-repo/stores.md#where-artifacts-get-created-when-using-stores)を参照してください。

値にはストア ID または次のようなマップを指定します。

```yaml
store:
  id: team-plans
  checkout: dedicated
```

| キー | 型 | 必須 | 意味 |
|---|---|---|---|
| `id` | 文字列 | はい | ストア ID。 |
| `checkout` | `shared` または `dedicated` | いいえ | このプロジェクトが使うストアのチェックアウト。既定値は `shared`。 |

- **`shared`** では登録済みのチェックアウトを使います（既定）。`store: team-plans` とだけ書いても同じです。
- **`dedicated`** では [`openspec store bind`](../cli.md#openspec-store-bind) でこのプロジェクトに関連付けたチェックアウトを使います。

未定義のキーや `checkout` の値は無効です。旧バージョンの CLI はマップ形式に対応していません。

設定方法と問題の解決方法は [Git ワークツリーでストアを使う](../../multi-repo/stores.md#using-stores-with-git-worktrees)を参照してください。

### references

このプロジェクトの作業で仕様を参照するストア ID です。各ストアの仕様索引（ID、要約、取得コマンド）が instructions の出力へ追加されます。仕様本文は挿入されず、ルート解決にも影響しません。各項目にはストア ID、または`id`と任意の clone 元`remote`を含むマップを指定します。

```yaml
references:
  - platform-specs
  - id: billing-specs
    remote: git@github.com:acme/billing-specs.git
```

### skillsScope

`skillsScope: project` は、チームがこのリポジトリ内に OpenSpec スキルを保持することを記録します。`openspec update` で**このプロジェクトに保持**を選ぶと書き込まれます。このファイルをコミットして他のメンバーが pull すると、同じ質問は表示されません。後から[グローバルスキル](../../start/setup.md#move-an-existing-project-to-the-global-skills)へ切り替えるには、`openspec init --scope global` を実行します。この行も削除されます。手動で行を削除してもスキルは移動せず、update が再び保存先を確認します。

### lifecycle

名前を付けたエージェントのアクション（`actions`）と、そのアクションをどのフックに割り当てるか（`triggers`）を指定します。OpenSpec はフックを問い合わせたスキルやコマンドに該当するアクションを返すだけで、自ら実行することはありません。用途は[ライフサイクルアクション](../../customize/lifecycle-actions.md)を参照してください。

```yaml
lifecycle:
  actions:
    check-requirements:
      title: 実装前にリンク先の要件を確認する
      description: リンク先の課題と照合し、要件の不足や矛盾を指摘する。
      instructions: |
        変更の計画用アーティファクトとリンク先の課題を読む。
        リンク先の課題がなければ、このアクションをスキップする。
        要件の不足や矛盾を報告し、どう進めるかを確認する。
        課題にアクセスできない場合は、その旨を報告する。
  triggers:
    - on: change.apply.before
      action: check-requirements
      mode: suggest
```

`lifecycle` で使えるキーは `actions` と `triggers` だけです。どちらも省略できます。

#### actions

アクション ID とアクションの対応を表すマップです。ID はケバブケース（`check-requirements` など）で指定します。

| キー | 仕様 |
| --- | --- |
| `instructions` | 必須。エージェントが従う指示を空でない文字列で指定します。 |
| `title` | 任意。エージェントがアクションを提案するときに表示する空でない文字列。既定値はアクション ID です。 |
| `description` | 任意。タイトルと一緒に表示する空でない文字列。 |

#### triggers

トリガーのリストです。各トリガーは 1 つのアクションを 1 つのフックに割り当てます。

| キー | 仕様 |
| --- | --- |
| `on` | 必須。組み込みフックまたはカスタムフックの名前。 |
| `action` | 必須。`lifecycle.actions` にあるアクション ID。 |
| `mode` | 必須。`suggest`（提案してユーザーの回答を待ち、承諾された場合だけ実行）または `auto`（確認なしで実行）。 |

組み込みフックは `change.create.before`、`change.create.completed`、`change.apply.before`、`change.apply.completed`、`change.archive.before`、`change.archive.completed` です。カスタムフックは `custom.security-review.completed` のように、`custom.` に続けてケバブケースの名前をドット区切りで指定します。

同じフックのアクションはトリガーの記載順に実行します。1 つのアクションに対し、複数のフックにトリガーを設定できます。

<a id="validation"></a>

#### 検証

次のいずれかに該当すると、`lifecycle:` ブロック全体が無効になります。

- ファイルの最上位に `lifecycle:` が複数ある
- `lifecycle:` 内に `*missing` など読み込めない YAML エイリアスがある
- いずれかの階層に、`command:` など将来用のフィールドを含む未知のキーがある
- トリガーに未対応の `policy` がある
- アクション ID が重複している（YAML キーの重複を含む）
- `on` と `action` の組み合わせが同じトリガーが 2 つある
- トリガーに `on`、`action`、`mode` のいずれかがない
- トリガーの `action` が `lifecycle.actions` にないアクションを指定している
- `mode` が `suggest` と `auto` のどちらでもない
- `instructions` がないか空、または `title` や `description` が空
- アクション ID がケバブケースになっていない
- 組み込み以外のフック名が `custom.` で始まらない、またはカスタムフックの形式が不正（`custom.`、`custom..foo`、`custom.Foo`）

無効なブロックからはアクションを一切読み込みません。

- `openspec lifecycle actions` は問題を一覧表示し、終了コード 1 で終了します。
- `openspec validate --all` は `config/lifecycle` を検証失敗として問題を報告し、終了コード 1 で終了します。
- `openspec instructions create`、`openspec instructions apply --change <id>`、`openspec instructions archive --change <id>` はブロックが無効であることを報告しますが、終了コードは 0 です。`--json` では `lifecycle` の代わりに `lifecycleError` を返し、ほかの出力は変更しません。テキストでは `### ライフサイクル設定エラー` に問題を表示します。

ライフサイクル設定を使わないコマンド（`openspec list`、`openspec status`、`openspec archive`、アーティファクトごとの `openspec instructions <artifact> --change <id>` など）は、有効かどうかにかかわらず `lifecycle:` ブロックを無視します。

#### ストア

[ストア](../../multi-repo/stores.md)をルートに使うプロジェクトでは、ストアの `openspec/config.yaml` だけから `lifecycle:` を読み取ります。リポジトリとストアの設定をマージすることはありません。

`store:` でストアを選択するリポジトリの `config.yaml` に `lifecycle:` は書けません。記載すると無効なブロックとして報告され、ストアの設定へ移すよう案内されます。

### presets

このプロジェクトの変更で使えるプリセットです。用途は[プリセット](../../customize/presets.md)を参照してください。

```yaml
presets:
  - repo: https://github.com/acme/openspec-presets
    sha: 3f9c2e1a7b5d4c0e9f8a1b2c3d4e5f6a7b8c9d0e
    use: [strict-tdd, lightweight-tdd]
  - path: ../../my-presets
    use: [experimental]
```

各項目は Git リポジトリまたはローカルフォルダにある 1 つのプリセット集を表します。

| キー | 仕様 |
| --- | --- |
| `repo` | Git リポジトリの場合は必須。ユーザー名とパスワードを含まない HTTPS URL、またはパスワードを含まない SSH URL。 |
| `sha` | Git リポジトリの場合は必須。使用するコミットの完全なハッシュ値。 |
| `path` | ローカルフォルダの場合は必須。フォルダの絶対パスまたは `config.yaml` があるフォルダからの相対パス。 |
| `use` | 必須。リンクするプリセット名を 1 つ以上指定します。 |

リストの先頭のプリセットが新しい変更の既定値になります。

名前は大文字と小文字を含めて、プリセット集の `presets/` フォルダ内のファイル名と正確に一致する必要があります。同名のプリセットを 2 つリンクすることはできません。

#### プリセットファイル

プリセット集の `presets/<name>.yaml` に次のフィールドを設定できます。

| キー | 仕様 |
| --- | --- |
| `schema` | 必須。プリセット集の `schemas/` フォルダにあるスキーマ名、または組み込みスキーマ名。両方に同じ名前があれば、プリセット集のものを使います。 |
| `context`、`rules`、`operations`、`lifecycle` | 任意。`config.yaml` と同じです。 |

ほかのフィールドを指定するとエラーになります。

<a id="downloads"></a>

#### ダウンロード

OpenSpec は Git を使い、各コミットを一度だけデータディレクトリ内の `presets` フォルダにダウンロードします。

| プラットフォーム | フォルダ |
| --- | --- |
| macOS、Linux | `~/.local/share/openspec/presets/` |
| Windows | `%LOCALAPPDATA%\openspec\presets\` |

`XDG_DATA_HOME` を設定している場合は、どのプラットフォームでも `$XDG_DATA_HOME/openspec/presets/` を使います。このフォルダはいつでも削除できます。

#### エラー

リンク済みのプリセットに 1 つでも問題があると、修正するかリンクを解除するまで、そのプロジェクトを使うコマンドが停止します。リスト形式でない `rules` など、`config.yaml` なら警告を出して無視する値も対象です。`--json` ではエラーの `code` が `preset_` で始まります。`openspec init`、`openspec update`、`openspec doctor` は引き続き実行できます。

#### ストア

[ストア](../../multi-repo/stores.md)をルートに使うプロジェクトでは、ストアの `openspec/config.yaml` から `presets` を読み取ります。`store:` でストアを選択するリポジトリの `config.yaml` には `presets` を設定できません。

## 例

設定済みの`config.yaml`：

```yaml
schema: spec-driven

context: |
  設計とタスクでは Windows、macOS、Linux を対象にする
  すべてのアーティファクトをスペイン語で記述する

rules:
  proposal:
    - proposal は 500 語以内にする
    - 対象外の内容を必ず明記する
  tasks:
    - タスクは最長 2 時間の単位に分ける

operations:
  apply:
    guidance:
      - テストの要約は簡潔にする
  archive:
    guidance:
      - 完了前に archive の結果を要約する
```

## 旧ファイル名

`config.yaml`がない場合は、`openspec/config.yml`を別名として読み取ります。両方のファイルがある場合は`config.yaml`を優先し、`config.yml`を無視します。`openspec init`は`config.yaml`を作成します。
