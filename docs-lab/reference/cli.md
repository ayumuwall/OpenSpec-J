# CLI

> `openspec`のターミナルコマンド。

<!-- CLI 本体のインストール、更新、アンインストールは installation.md で扱う。 -->

## コマンド

**セットアップ**

| コマンド                              | 動作                                                   |
| ------------------------------------- | ------------------------------------------------------ |
| [`openspec init`](#openspec-init)     | プロジェクトで OpenSpec を初期化します。               |
| [`openspec update`](#openspec-update) | インストール済みの OpenSpec 指示ファイルを更新します。 |
| [`openspec config`](#openspec-config) | グローバル設定を表示、変更します。                     |

**変更と仕様**

| コマンド                                  | 動作                                                        |
| ----------------------------------------- | ----------------------------------------------------------- |
| [`openspec list`](#openspec-list)         | 変更を一覧表示します。`--specs`を付けると仕様を表示します。 |
| [`openspec show`](#openspec-show)         | 変更または仕様を Markdown か JSON で表示します。            |
| [`openspec view`](#openspec-view)         | 仕様と変更のダッシュボードを 1 画面で表示します。           |
| [`openspec validate`](#openspec-validate) | 変更と仕様の構造を検証します。                              |
| [`openspec archive`](#openspec-archive)   | 完了した変更をアーカイブへ移し、本仕様を更新します。        |

**ワークフローとスキーマ**

これらのコマンドの多くは、ワークフロー内でエージェントが実行します。

| コマンド                                          | 動作                                                                             |
| ------------------------------------------------- | -------------------------------------------------------------------------------- |
| [`openspec new`](#openspec-new)                   | 新しい変更ディレクトリを作成します。                                             |
| [`openspec status`](#openspec-status)             | 1 件またはすべての進行中の変更について、アーティファクトの完了状況を表示します。 |
| [`openspec instructions`](#openspec-instructions) | アーティファクトの作成、適用、アーカイブに使う指示を表示します。                 |
| [`openspec templates`](#openspec-templates)       | スキーマの各アーティファクトで使うテンプレートの解決済みパスを表示します。       |
| [`openspec schemas`](#openspec-schemas)           | 利用可能なワークフロースキーマを一覧表示します。                                 |
| [`openspec schema`](#openspec-schema)             | スキーマを調査、フォーク、作成します（実験的）。                                 |

**マルチリポジトリ（ベータ）**

| コマンド                                | 動作                                                                       |
| --------------------------------------- | -------------------------------------------------------------------------- |
| [`openspec store`](#openspec-store)     | マシンに登録する独立した OpenSpec リポジトリ（ストア）を作成、管理します。 |
| [`openspec doctor`](#openspec-doctor)   | 解決済み OpenSpec ルートの関連状態を診断します。                           |
| [`openspec context`](#openspec-context) | 解決済み OpenSpec ルートの作業コンテキストを表示します。                   |
| [`openspec workset`](#openspec-workset) | 個人用の作業ビューを作成、保存、表示します。                               |

**ユーティリティ**

| コマンド                                      | 動作                                          |
| --------------------------------------------- | --------------------------------------------- |
| [`openspec version`](#openspec-version) | インストール済みバージョンを表示し、必要に応じて更新を確認します。 |
| [`openspec install`](#openspec-install) | Node.js 不要の単体実行版 `openspec` をインストールします。 |
| [`openspec feedback`](#openspec-feedback)     | OpenSpec に関するフィードバックを送信します。 |
| [`openspec completion`](#openspec-completion) | シェル補完をインストールまたは生成します。    |

**非推奨**

| コマンド                              | 動作                                                                                                           |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| [`openspec change`](#openspec-change) | 変更を対象とする show、list、validate の名詞形式です。CLI は警告を表示し、動詞から始まるコマンドを案内します。 |
| [`openspec spec`](#openspec-spec)     | 仕様を対象とする show、list、validate の名詞形式です。同じ警告が表示されます。                                 |

すべてのコマンドで`-h, --help`を使用できます。引数なしの`openspec`では、次のオプションも使用できます。

- `-V, --version`：CLI のバージョンを表示します。
- `--no-color`：色付き出力を無効にします。

## openspec init

プロジェクトで OpenSpec を初期化します。

```bash
openspec init                        # カレントディレクトリで対話式にツールを選択
openspec init --tools claude,cursor  # 指定したツールをプロンプトなしで設定
openspec init --tools none           # openspec/ 構成だけを作成し、ツール用ファイルは作らない
```

`--tools`を指定しない場合、対話式ターミナルではツールの選択を求められます。非対話環境では、プロジェクト内で検出したツールを設定します。ツールが見つからなければ終了コード 1 で終了し、有効な ID を表示します。ただし、[グローバルスキル](../start/setup.md#install-the-skills-once-for-every-project)を導入済みなら、そのスキルを使います。

**ストアのみのリポジトリ**

`openspec/config.yaml` に `store:` 行があり、リポジトリ内に仕様や変更がない場合は、リポジトリルートで init を実行します。

```bash
# コードリポジトリに Claude Code の連携ファイルをインストール
openspec init --scope project --tools claude
```

- **連携ファイル**：コードリポジトリに生成します。
- **`openspec/config.yaml`**：バイト単位で変更せず保持します。
- **`openspec/specs/` と `openspec/changes/`**：コードリポジトリには作成しません。

サブディレクトリで実行すると終了コード1で終了し、リポジトリルートでの実行を案内します。`--language` も終了コード1になります。言語は外部ストアの設定に属するため、ストアルートで init を実行するか、その設定を直接編集してください。

**引数**

| 引数   | 内容                                                                                               |
| ------ | -------------------------------------------------------------------------------------------------- |
| `path` | 初期化するプロジェクトディレクトリ。既定値はカレントディレクトリです。存在しない場合は作成します。 |

**オプション**

| フラグ | 動作 |
|---|---|
| `--tools <tools>` | カンマ区切りのツール ID、`all`、`none`。選択画面を省略します。ID は[対応ツール](supported-tools.md)を参照してください。 |
| `--language <language>` | 新規プロジェクト設定に言語の指示を追加します。リポジトリの `store:` 行が外部ストアを指す場合は使用できません。 |
| `--force` | 以前の OpenSpec 構成にあるファイルを確認せず削除します。指定しない対話実行では、削除前に確認します。 |
| `--profile <profile>` | この実行だけグローバル設定のプロファイルを上書きします。`core` は標準ワークフローセット、`custom` はグローバル設定へ保存したワークフローです。 |
| `--no-animation` | アニメーションの代わりに静止したウェルカム画面を表示します。 |
| `--copilot-cloud`, `--no-copilot-cloud` | GitHub 上の Copilot エージェントが必要とするファイルを作成するかどうかを指定します。スキルをプロジェクト内に置く必要があります。[GitHub Copilot](supported-tools.md#github-copilot)を参照してください。 |
| `--scope <scope>` | スキルをマシンにインストールする `global`、またはリポジトリとともにコミットする `project` を指定します。 |

`--scope` を省略すると、既存のリポジトリ内のスキルはそのまま保持します。そのリポジトリで `--scope global` を指定すると、マシンへスキルをインストールし、確認せずにリポジトリ内のコピーを削除します。新規セットアップでは `--scope`、`OPENSPEC_SKILLS_SCOPE`、マシンの `skillsScope` 設定の順に優先します。選択したツールがプロジェクト内のスキルを必要とする場合、または GitHub 上の Copilot エージェントを指定した場合を除き、既定値は `global` です。

**出力**

プロジェクト内にスキルを置く場合（`--scope project`）、OpenSpec は `.agents/skills/` に一度だけ書き込みます。必要なツールには固有フォルダからのリンクを作成します。Windows ではコピーを使います。

```
▌ OpenSpec 構成を作成しました
✔ Claude Code のセットアップが完了しました

OpenSpec のセットアップが完了しました

新規作成: Claude Code
.agents/skills/ にスキル7個を作成しました（.claude/skills/ にも配置）
設定: openspec/config.yaml（スキーマ: spec-driven）

はじめに:
  最初の変更を開始: /openspec-propose "あなたのアイデア"
```

マシンにスキルをインストールする場合は、概要に `~/.agents/skills/ にスキル7個を作成しました（このマシンの全プロジェクトで利用可能）` と表示し、プロジェクト内には `openspec/` だけを置きます。

`--tools none` は `openspec/` フォルダだけを作成し、ツールを設定しません。初期化済みのプロジェクトでは、インストール済みファイルをその場で書き直します。概要には `更新: Claude Code` と `設定: openspec/config.yaml（既存）` が表示されます。

**終了コード**

- `0`：セットアップが完了しました。
- `1`：`--tools`、`--profile`、`--scope`（または `OPENSPEC_SKILLS_SCOPE`）の値が無効、非対話実行でツールを検出できず `--tools` も未指定、グローバルインストールが失敗または選択した全ツールが非対応、あるいはストアのみの構成で実行方法が不正です。

## openspec update

インストール済みの OpenSpec 指示ファイルを更新します。

```bash
openspec update             # CLI より古いツールファイルを更新
openspec update --force     # 最新でもファイルを書き直す
openspec update --dry-run   # 変更するファイルを表示し、書き込まない
```

既存プロジェクトをグローバルスキルへ切り替えるには、ターミナルで update を実行します。Enter を押すとプロジェクト内のスキルを保持します。管理者がファイルの削除をコミットした後、他のメンバーは各自のチェックアウトで update を実行してツールを設定します。非対話実行では現在の保存先を保持します。

`openspec update` は、ダウングレード後も実行中の OpenSpec のバージョンに合わせてスキルを更新します。

- **プロジェクト内のスキル**：プロジェクト内で `openspec update` を実行します。グローバルスキルはそのままです。
- **グローバルスキル**：プロジェクトの外か、グローバルスキルを使うプロジェクト内で `openspec update` を実行します。

プロジェクト内のスキルを更新したときにグローバルスキルも更新が必要なら、その手順を表示します。dry-run の計画には、予定されているグローバルスキルの更新も表示します。CLI のアップグレードの案内を省くには、`OPENSPEC_NO_UPDATE_CHECK=1` を設定してください。

**引数**

| 引数   | 内容                                                                 |
| ------ | -------------------------------------------------------------------- |
| `path` | 更新するプロジェクトディレクトリ。既定値はカレントディレクトリです。 |

**オプション**

| フラグ    | 動作                                                       |
| --------- | ---------------------------------------------------------- |
| `--force` | 最新の場合も、設定済みの全ツールのファイルを書き直します。 |
| `--dry-run` | 追加・変更・削除する全ファイルを表示し、書き込みません。CLI の更新確認や質問も行いません。`--force` と併用すると強制更新を事前確認できます。 |
| `--json` | `--dry-run` と併用すると計画を JSON で出力します。`--dry-run` なしでは終了コード1です。 |

**更新内容を事前確認する**

`--dry-run` は非対話実行と同じ処理を通り、書き込みと削除を実行せずに記録します。実際の更新が触れるすべてのファイルを表示します。

- ツールの旧ディレクトリからの移動（`.kimi/` → `.kimi-code/`、`.windsurf/` → `.devin/`、`.codex/`・`.agent/` → `.agents/`）
- プロファイル導入前のインストールにグローバル設定を保存する処理
- GitHub Copilot クラウドエージェントファイルの同期
- `--force` 指定時の、旧形式だけに存在するツールの設定と旧ファイルの削除（廃止されたグローバル Codex プロンプトを含む）

```bash
openspec update --dry-run
```

```
2 個のファイルを変更する予定です:
  update  .agents/skills/openspec-propose/SKILL.md  (openspec)
  add     ~/.config/openspec/config.json  (openspec)
```

`--dry-run --json` は、同じ計画を1つの JSON として出力します。

```json
{
  "changes": [
    { "path": ".agents/skills/openspec-propose/SKILL.md", "action": "update", "tool": "openspec" },
    { "path": "~/.config/openspec/config.json", "action": "add", "tool": "openspec" }
  ],
  "notes": [],
  "failures": []
}
```

| フィールド | 内容 |
|---|---|
| `changes[].path` | プロジェクトからの相対パス。グローバルスキルやグローバル設定などのプロジェクト外のファイルは、ホーム配下なら `~/...`、ホーム外なら絶対パスです。 |
| `changes[].action` | `add`、`update`、`delete`。更新前後のバイト列が同じファイルは含みません。 |
| `changes[].tool` | `claude` など、ファイルが属する設定済みツール。共有の `.agents/skills/` 内のスキル、グローバル設定、旧ファイルの削除など、特定のツールに属さないものは `openspec` です。 |
| `notes[]` | 対話実行なら確認や警告を表示する手順の `{ code, message }`。`legacy-tool-directories` は確認が必要な移動で、`changes` には移動するものとして含みます。`legacy-artifacts` は、旧形式の `openspec-proposal.md` コマンドや `AGENTS.md` のマーカーブロックなどが見つかったことを示します。`--force` なしの非対話更新では触れないため、計画にも含みません。`--dry-run --force` では削除も表示します。通常の更新では空です。 |
| `failures[]` | 実際の更新で失敗するツールごとの `{ tool, error }`。ファイルの位置にディレクトリがある、ディレクトリの位置にファイルがある、書き込み権限がないなども含みます。そのツールの `changes` は実際に停止する位置までで、他のツールの計画は続けます。ディスク容量不足など、書き込み時にだけ判明する失敗は予測できません。 |

OpenSpec ディレクトリがないなど、計画前の失敗でも JSON を1つだけ出力します。空の計画に `severity`、`code`（`update_error`）、`message` を持つ `status` 配列を追加し、終了コード1で終了します。

**出力**

すべてのツールファイルが CLI バージョンと一致している場合：

```
✓ すべての 1 ツールは最新です（v1.7.0）
  ツール: claude

ファイルを再生成するには --force を使用してください。
```

ツールファイルが古い CLI で生成されている場合は、次のように表示されます。`--force`を指定して最新のファイルを書き直す場合、対象ツールには`claude (設定同期)`と表示されます。

```
更新対象: 1 件（claude (1.6.0 → 1.7.0)）

✔ Claude Code を更新しました

✓ 更新: Claude Code（v1.7.0）
ツール: Claude Code
```

Cursor や Kiro など IDE ベースのツールを更新した場合は、最後に `IDEを再起動してスキルを再読み込みしてください。` と表示します。

OpenSpec がないディレクトリでは更新しません。

```
✖ エラー: OpenSpec ディレクトリが見つかりません。先に 'openspec init' を実行してください。
```

**終了コード**

- `0`：ファイルを更新しました。または、すべて最新です。
- `1`：指定したパスに OpenSpec ディレクトリがないか、更新に失敗しました。

## openspec config

グローバル設定を表示、変更します。

```bash
openspec config list                  # 現在の設定を表示
openspec config set profile core   # 1 つの値を変更
openspec config profile               # 対話式ワークフローピッカー
```

| サブコマンド        | 動作                                                       |
| ------------------- | ---------------------------------------------------------- |
| `path`              | 設定ファイルの場所を表示します。                           |
| `list`              | 現在の設定をすべて表示します。                             |
| `get <key>`         | 1 つの値を加工せず表示します。スクリプトから利用できます。 |
| `set <key> <value>` | 型を自動変換して値を設定します。                           |
| `unset <key>`       | キーを削除し、既定値へ戻します。                           |
| `reset`             | すべての設定を既定値へ戻します。                           |
| `edit`              | 設定ファイルを`$EDITOR`で開きます。                        |
| `profile [preset]`  | インストールするワークフローを設定します。                       |

設定はマシン全体へ適用され、`config path`が示す場所に JSON で保存されます。`$XDG_CONFIG_HOME`を設定している場合は`$XDG_CONFIG_HOME/openspec/config.json`です。それ以外は、macOS と Linux では`~/.config/openspec/config.json`、Windows では`%APPDATA%\openspec\config.json`です。すべてのサブコマンドで`--scope <scope>`を指定できますが、現在使えるのは`global`だけです。ほかのスコープを指定すると終了コード 1 で終了し、`エラー: project-local config はまだ実装されていません`と表示します。

### openspec config path

```bash
openspec config path
```

```
/Users/you/.config/openspec/config.json
```

### openspec config list

```bash
openspec config list          # 読みやすい設定とプロファイル概要
openspec config list --json   # 未加工の設定を JSON で表示
```

**オプション**

| フラグ   | 動作                                   |
| -------- | -------------------------------------- |
| `--json` | 設定オブジェクトを JSON で表示します。 |

**出力**

各設定に続いてプロファイル概要を表示します。プロファイルが明示指定か既定値かを示し、`delivery` は廃止済みと表示します。

```
featureFlags: {}
profile: core
delivery: skills

プロファイル設定:
  profile: core (既定値)
  delivery: skills (2.0 で廃止、無視されます)
  workflows: propose, explore, apply, update, sync, archive (core プロファイル由来)
```

### openspec config get

```bash
openspec config get profile
```

**引数**

| 引数  | 内容                                                                                        |
| ----- | ------------------------------------------------------------------------------------------- |
| `key` | 読み取るキー。ドットを使うと、ネストした値へアクセスできます（`featureFlags.workspaces`）。 |

**出力**

スクリプトでそのまま使える値だけを表示します。オブジェクトは 1 行の JSON で表示します。

```
core
```

**終了コード**

- `0`：値を表示しました。
- `1`：キーに値がありません。この場合は何も表示しません。

### openspec config set

```bash
openspec config set profile core
openspec config set featureFlags.workspaces true
```

**引数**

| 引数    | 内容                                                                        |
| ------- | --------------------------------------------------------------------------- |
| `key`   | 書き込むキー。ネストした値にはドットを使います。                            |
| `value` | 新しい値。`true`と`false`は真偽値へ、数字だけの文字列は数値へ変換されます。 |

**オプション**

| フラグ            | 動作                                       |
| ----------------- | ------------------------------------------ |
| `--string`        | 型を変換せず、値を文字列として保存します。 |
| `--allow-unknown` | スキーマにないキーを許可します。           |

**出力**

```
featureFlags.workspaces = true を設定しました
```

古いスクリプトとの互換性のため `delivery` も受け付けますが、動作には影響しません（[2.0 へのアップグレード](../help/upgrade-to-2.md)）。

```
delivery = "skills" を設定しました
注: delivery の設定は動作に影響しません。OpenSpec 2.0 はスキルだけをインストールします。
```

未知のキーまたは無効な値を指定すると、保存せず終了コード1で終了します。

```
エラー: 無効な設定キー "bogus.key" です。 Unknown top-level key "bogus".
利用可能なキーを確認するには "openspec config list" を使ってください。
このチェックを回避するには --allow-unknown を渡してください。
```

```
エラー: 無効な設定です - profile: Invalid option: expected one of "core"|"custom"
```

設定ファイルが不正な JSON、またはルートが`null`や配列など JSON オブジェクト以外の場合、`config set`、`config unset`、`config profile`はファイルを変更せず終了コード 1 で終了します。`openspec config edit`で修正するか、`openspec config reset --all`で置き換えてください。

```
エラー: /home/you/.config/openspec/config.json を解析できなかったため、変更しませんでした。
"openspec config edit" で修正するか、"openspec config reset --all" でリセットしてください。
```

修正するまで、テレメトリーと `openspec update` のバックグラウンド更新確認は停止します。明示的な `openspec version --check` は引き続き実行できます。

### openspec config unset

```bash
openspec config unset profile
```

キーを削除し、既定値へ戻します。組み込みの既定値があるキーは常に設定済みとして扱うため、一度も明示設定していない場合も成功と表示されます。

```
profile を削除しました（デフォルトへ戻しました）
```

値がまったくないキーでは、`キー "featureFlags.nothere" は設定されていません`と表示します。どちらの場合も終了コードは 0 です。設定ファイルを解析できない場合は、`config set`と同じく終了コード 1 で終了します。

### openspec config reset

```bash
openspec config reset --all      # 確認を表示
openspec config reset --all -y   # プロンプトなし
```

**オプション**

| フラグ      | 動作                                 |
| ----------- | ------------------------------------ |
| `--all`     | 必須。すべての設定をリセットします。 |
| `-y, --yes` | 確認プロンプトを省略します。         |

**出力**

```
設定をデフォルトへリセットしました
```

`--all`を指定しない場合は終了コード 1 で終了し、使用方法を表示します。

**終了コード**

- `0`：リセットしました。または、確認で「いいえ」を選びました。
- `1`：`--all`が指定されていません。
- `130`：Ctrl+C でプロンプトをキャンセルしました。

### openspec config edit

```bash
openspec config edit
```

設定ファイルを`$EDITOR`で開きます。`$EDITOR`がなければ`$VISUAL`を使います。ファイルがなければ、先に既定値で作成します。エディタを閉じるとファイルを検証します。JSON または設定が無効な場合は終了コード 1 で終了します。

エディタの指定には引数や引用符付きパスを含められます。例：`code --wait`、`"/Applications/Sublime Text.app/Contents/SharedSupport/bin/subl" -w`。シェルを介さず分割するため、`$VAR`、`~`、`;`はそのまま渡します。起動できない場合や非ゼロで終了した場合は、1行のエラーを表示して終了コード 1 で終了します。

エディタが設定されていない場合も終了コード 1 です。

```
エラー: エディタが設定されていません
EDITOR または VISUAL 環境変数に使いたいエディタを設定してください
例: export EDITOR=vim
```

### openspec config profile

```bash
openspec config profile        # 対話式ピッカー（ターミナルが必要）
openspec config profile core   # core プリセットを直接適用
```

**引数**

| 引数     | 内容                                                                                                     |
| -------- | -------------------------------------------------------------------------------------------------------- |
| `preset` | 任意のプリセット名。現在使えるのは`core`だけです。コアワークフローを選択します。 |

プリセットを指定しない場合は、対話式ピッカーに現在のワークフローが表示されます。ワークフローはチェックボックスで選びます。変更差分を表示し、OpenSpec プロジェクト内であれば`openspec update`の実行も提案します。非対話環境では終了コード 1 で終了します。

```
対話モードが必要です。`openspec config profile core` を使うか、環境変数 / フラグで設定してください。
```

**出力**

変更した設定は、各プロジェクトを更新するまで反映されません。

```
設定を更新しました。プロジェクトに適用するには各プロジェクトで `openspec update` を実行してください。
```

**終了コード**

- `0`：プロファイルを保存しました。または、現在の設定を維持しました。
- `1`：プリセットが不明、非対話環境、または提案された`openspec update`が失敗しました。
- `130`：Ctrl+C でピッカーをキャンセルしました。

## openspec list

変更を一覧表示します。`--specs`を付けると仕様を表示します。

```bash
openspec list                    # 進行中の変更を更新日時の新しい順に表示
openspec list --archived         # アーカイブ済み変更を表示
openspec list --all              # 進行中とアーカイブ済みの変更を表示
openspec list --specs            # 仕様と要件数を表示
openspec list --json             # 解決済みルートを含む機械可読形式
```

各行は、解決済みルートの `openspec/changes/` または `openspec/specs/` から取得します。既定の変更一覧では `openspec/changes/archive/` を除外します。

**オプション**

| フラグ           | 動作                                                                                           |
| ---------------- | ---------------------------------------------------------------------------------------------- |
| `--specs`        | 変更の代わりに仕様を一覧表示します。                                                           |
| `--changes`      | 変更を一覧表示します。既定の動作です。                                                         |
| `--archived` | アーカイブ済み変更だけを表示します。`--specs` とは併用できません。 |
| `--all` | 進行中とアーカイブ済みの変更を表示します。`--specs` とは併用できず、`--archived` より優先します。 |
| `--sort <order>` | `recent`は更新日時の新しい順、`name`は名前順です。既定値は`recent`です。仕様は常に名前順です。 |
| `--json`         | 表の代わりに JSON を表示します。                                                               |
| `--store <id>`   | 現在のプロジェクトではなく、登録済みストアを OpenSpec ルートとして使います。                   |

**出力**

変更ごとに名前、タスク状況、最終更新日時を 1 行で表示します。状況は`タスクなし`、`2/5 タスク`、`✓ 完了`のいずれかです。

```
変更一覧:
  add-rate-limit     タスクなし      just now
```

`--all` は進行中とアーカイブ済みの変更を別の見出しで表示します。各グループを指定した順序で並べます。

```
変更一覧:
  add-rate-limit     タスクなし      just now

アーカイブ済み変更一覧:
  2026-08-10-add-login     ✓ 完了    2d ago
```

```
仕様一覧:
  api     要件 1
```

`--json`ではタスク数に加え、`status`へ`no-tasks`、`in-progress`、`complete`のいずれかを出力します。

```json
{
  "changes": [
    {
      "name": "add-rate-limit",
      "completedTasks": 0,
      "totalTasks": 0,
      "lastModified": "2026-08-11T13:44:40.171Z",
      "status": "no-tasks"
    }
  ],
  "root": {
    "path": "/Users/you/projects/my-app",
    "source": "nearest"
  }
}
```

`--archived` または `--all` を指定すると、各変更オブジェクトに真偽値の `archived` が含まれます。結合した配列は指定した順序で並びます。追跡対象のタスクファイルに未完了タスクがあれば、アーカイブ済みでも `in-progress` になる場合があります。どちらのフラグもない場合、JSON の構造は変わりません。

対象がない場合は `進行中の変更はありません。`、`アーカイブ済みの変更はありません。`、`変更はありません。`、または `仕様が見つかりません。` と表示し、終了コード0で終了します。

変更は`openspec/changes/`直下のディレクトリです。仕様とは異なり、名前空間フォルダへ入れ子にできません。`changes/mobile/refresh-token/`だけを含む`changes/mobile/`は「変更ではありません」と表示し、入れ子の場所を警告します。`--json`ではその項目へ`nested`配列、トップレベルへ`warnings`配列を追加します。`show`、`status`、`validate`、`archive`も同じ案内で拒否します。変更を1階層上へ移し、名前に名前空間を含めてください。

```bash
mv openspec/changes/mobile/refresh-token openspec/changes/mobile-refresh-token
rmdir openspec/changes/mobile
```

**終了コード**

- `0`：一覧を表示しました。対象がない場合も 0 です。
- `1`：OpenSpec ルートが見つかりません。プロジェクト外で、`--store`も指定していない場合に発生します。

## openspec show

変更または仕様を Markdown か JSON で表示します。

```bash
openspec show add-rate-limit              # 変更：proposal.md を表示
openspec show add-rate-limit --diff       # 変更：要件差分を追加表示
openspec show api                         # 仕様：spec.md を表示
openspec show api --json --no-scenarios   # シナリオ本文を除いた仕様 JSON
```

名前を指定しない場合、変更と仕様のどちらを表示するか尋ねた後、選択できる項目を一覧表示します。非対話環境では終了コード 1 で終了し、直接指定する形式を表示します。

**引数**

| 引数        | 内容                                                            |
| ----------- | --------------------------------------------------------------- |
| `item-name` | 表示する変更または仕様のフォルダ名（`add-rate-limit`、`api`）。 |

**オプション**

| フラグ                   | 動作                                                                                                           |
| ------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `--json`                 | Markdown の代わりに構造化 JSON を表示します。                                                                  |
| `--type <change\|spec>`  | 変更と仕様が同じ名前の場合に種類を指定します。                                                                 |
| `--no-interactive`       | プロンプトを表示しません。名前がなければエラーになります。                                                     |
| `--deltas-only`          | 変更の JSON 出力をデルタだけに制限します。変更の JSON は元からデルタだけなので、通常の`--json`と同じ出力です。 |
| `--requirements-only`    | `--deltas-only`の非推奨エイリアスです。標準エラーへ警告を表示します。                                          |
| `--diff`                 | 変更では、要件ごとのデルタ差分を追加します。仕様では警告を表示して無視します。                                 |
| `--requirements`         | 仕様の JSON で要件本文を残し、`scenarios`配列を空にします。                                                    |
| `--no-scenarios`         | 仕様の JSON で`--requirements`と同じ出力にします。                                                             |
| `-r, --requirement <id>` | 仕様の JSON で、1 から始まる位置を使って要件を 1 件表示します。`--requirements`とは併用できません。            |
| `--store <id>`           | 現在のプロジェクトではなく、登録済みストアを OpenSpec ルートとして使います。                                   |

解決後の種類に適用できないフラグは、標準エラーへ警告を表示して無視します。

**出力**

テキストモードではファイル内容をそのまま表示します。変更では`proposal.md`、仕様では`spec.md`を表示します。

```
# Add rate limiting

## Why
未認証のクライアントが API の処理能力を使い切る可能性がある。

## What Changes
- 公開 API にクライアント単位のレート制限を追加する。
```

変更へ`--diff`を指定すると、最初に提案を表示し、その後に`Specifications Changed (diffs)`セクションを表示します。ADDED 要件は全文を含みます。REMOVED 要件は記述済みの Reason と Migration を維持します。RENAMED 要件は FROM と TO を表示します。MODIFIED 要件は、対応する本仕様の要件との差分を unified diff で表示します。

MODIFIED の見出しが大文字と小文字、または空白を無視した場合だけ一致するときは、差分とともに、アーカイブ時の照合では完全一致が必要という警告を表示します。本仕様または要件がなければ、警告とデルタブロック全文を表示します。MODIFIED ブロックに文字上の差がない場合は`(no textual changes)`と表示します。

変更へ`--json`を指定すると、デルタを中心とした形式で出力します。

```json
{
  "id": "add-rate-limit",
  "title": "レート制限を追加",
  "deltaCount": 1,
  "deltas": [
    {
      "spec": "api",
      "operation": "ADDED",
      "description": "要件を追加: API は各クライアントを 1 分あたり 100 リクエストに制限しなければならない。",
      "requirement": {
        "name": "レート制限",
        "text": "API は各クライアントを 1 分あたり 100 リクエストに制限しなければならない。",
        "scenarios": [
          {
            "name": "クライアントが制限を超える",
            "rawText": "- **WHEN** クライアントが 1 分以内に 101 件目のリクエストを送信する\n- **THEN** API は 429 を返す"
          }
        ]
      },
      ...
    }
  ],
  "root": {
    "path": "/Users/you/projects/my-app",
    "source": "nearest"
  }
}
```

各要件の `name` は、見出しの `Requirement:` より後ろの文字列です。archive はこの名前で MODIFIED、REMOVED、RENAMED の項目を照合します。各シナリオの `name` は、見出しの `Scenario:` より後ろの文字列です。どちらも見出し末尾の `#` の並びは名前に含めません。

`--json --diff`でも、このトップレベル構造は変わりません。MODIFIED デルタへ`diff`文字列、`warning`文字列、またはその両方が追加されます。ほかの操作は変わりません。空の`diff`文字列は、本仕様とデルタのブロックが文字上同一であることを示します。

仕様へ `--json` を指定すると、要件とシナリオを一覧にします。変更の JSON と同じ `name` フィールドを含みます。

```json
{
  "id": "api",
  "title": "api",
  "overview": "公開 HTTP API の振る舞い。",
  "requirementCount": 1,
  "requirements": [
    {
      "name": "ヘルスチェック用エンドポイント",
      "text": "API はヘルスチェック用エンドポイントを公開しなければならない。",
      "scenarios": [
        {
          "name": "ヘルスチェックが成功する",
          "rawText": "- **WHEN** クライアントが GET /health をリクエストする\n- **THEN** API は 200 を返す"
        }
      ]
    }
  ],
  "metadata": {
    "version": "1.0.0",
    "format": "openspec"
  },
  "root": {
    "path": "/Users/you/projects/my-app",
    "source": "nearest"
  }
}
```

名前が見つからない場合は、近い候補を`不明な項目 'does-not-exist' です。次のいずれかですか: add-rate-limit, api?`のように表示します。変更と仕様の両方に一致する名前ではエラーになり、`--type`を指定するよう案内します。

**終了コード**

- `0`：項目を表示しました。
- `1`：名前が不明または曖昧です。非対話環境で名前がありません。`-r`の位置が範囲外です。`--requirements`と`-r`を併用しています。または、`--diff`でデルタか本仕様を読み取れません。

## openspec view

仕様と変更のダッシュボードを 1 画面で表示します。

```bash
openspec view   # プロジェクト概要を 1 画面で表示
```

view はダッシュボードを 1 回表示して終了し、キー入力を待ちません。変更はタスク進捗により、下書き（タスクなし）、進行中（進捗バーと割合を表示）、完了（すべてのタスクをチェック済み）へ分類します。仕様は要件数が多い順に表示します。

**オプション**

| フラグ         | 動作                                                                         |
| -------------- | ---------------------------------------------------------------------------- |
| `--store <id>` | 現在のプロジェクトではなく、登録済みストアを OpenSpec ルートとして使います。 |

**出力**

```
OpenSpec ダッシュボード

════════════════════════════════════════════════════════════
概要:
  ● 仕様: 1 件、要件 1 件
  ● 下書きの変更: 1 件
  ● 進行中の変更: 0 件
  ● 完了した変更: 0 件

下書きの変更
────────────────────────────────────────────────────────────
  ○ add-rate-limit

仕様
────────────────────────────────────────────────────────────
  ▪ api                            1 要件

════════════════════════════════════════════════════════════

詳細を見るには openspec list --changes または openspec list --specs を実行してください
```

タスクを実行中の変更がある場合は、概要へ`タスク進捗`行も表示します。

作業中の各変更は、タスクの進捗バーの下にスキーマとアーティファクトの状態も表示します。

```text
    └─ [spec-driven] proposal✓ specs→ design→ tasks✓
```

| 記号 | アーティファクトの状態 |
|---|---|
| `✓` | 出力が存在します。tasks アーティファクトも、チェックリストが未完了でもファイルが存在すれば完了です。 |
| `→` | 作成可能です。 |
| 記号なし | 必要な依存先がなく、作成できません。 |
| `(skipped)` | この変更ではスキップしています。 |

ワークフローを読み込めない場合、view は警告を表示し、タスクの進捗は引き続き表示します。`openspec status --change <name>` でワークフローを個別に確認してください。`openspec view --store <id>` を実行した場合は、status にも同じ `--store <id>` を渡します。

**終了コード**

- `0`：ダッシュボードを表示しました。
- `1`：OpenSpec ルートが見つかりません。プロジェクト外で、`--store`も指定していない場合に発生します。

## openspec validate

変更と仕様の構造を検証します。

```bash
openspec validate add-rate-limit   # 名前で変更または仕様を 1 件指定
openspec validate --all            # すべての変更と仕様
```

名前も一括処理フラグも指定しない場合は、検証する項目の選択を求められます。非対話環境では終了コード 1 で終了し、一括処理フラグを表示します。

**引数**

| 引数        | 内容                                                            |
| ----------- | --------------------------------------------------------------- |
| `item-name` | 検証する変更または仕様のフォルダ名（`add-rate-limit`、`api`）。 |

**オプション**

| フラグ                  | 動作                                                                                         |
| ----------------------- | -------------------------------------------------------------------------------------------- |
| `--all`                 | すべての変更と仕様を検証します。                                                             |
| `--changes`             | すべての変更を検証します。                                                                   |
| `--specs`               | すべての仕様を検証します。                                                                   |
| `--archived`            | 適用済みの仕様差分は検証せず、アーカイブ済み変更のタスク完了状況を確認します。               |
| `--strict`              | 警告も失敗として扱います。                                                                   |
| `--type <change\|spec>` | 変更と仕様が同じ名前の場合に種類を指定します。                                               |
| `--json`                | テキストの代わりに構造化レポートを表示します。                                               |
| `--report <mode>`       | 一括出力を `full`（既定）または `findings` にします。明示的な一括範囲の指定が必要です。      |
| `--concurrency <n>`     | 一括実行時の最大並列検証数。既定値は`OPENSPEC_CONCURRENCY`で、未設定なら 6 です。            |
| `--no-interactive`      | プロンプトを表示しません。名前がない、または曖昧な場合はエラーになります。                   |
| `--store <id>`          | 現在のプロジェクトではなく、登録済みストアを OpenSpec ルートとして使います。                 |

**出力**

一括実行では項目ごとに状態を 1 行表示し、その後に検出事項、最後に合計を表示します。

```
✓ change/add-rate-limit
✓ spec/api
結果: 成功 2 / 失敗 0 （計 2 件）
```

**タスクのチェックボックスに関する検出事項**

進捗はチェックボックスだけを数えます。通常の箇条書きではタスクが0件となり、`openspec list`と`openspec status`は作業なしと報告し、`openspec archive`は未完了を検出できません。Validate は、作業を列挙しているのにチェックボックスがない追跡対象ファイルを`WARNING`として報告します。

```text
⚠ [WARNING] tasks.md: この変更のタスク数は 0 件です。追跡対象のタスクファイルにチェックボックスがないため、"openspec list" と "openspec status" は作業なしと表示し、"openspec archive" は未完了を検出できません。各タスクを "- [ ] 1.1 説明" の形式で記述してください。
```

警告するのは、追跡対象全体にチェックボックスが1つもない場合だけです。実際のチェックリストと並ぶ説明文のファイルは報告せず、作成途中でも1つあれば進捗を数えます。`--strict`では警告を失敗として扱います。行番号は`--json`のレポートに含まれます。

コードフェンス、HTML コメント、YAML frontmatter、インデント付きコードは対象外です。貼り付けたターミナルの例をタスクリストとはみなしません。

**アーカイブ時のマージに関する検出事項**

変更を検証する際は、ファイルを書き込まず、現在の本仕様に対してアーカイブ用のマージ処理を実行します。`MODIFIED` の対象がない場合や `ADDED` 要件が競合する場合など、マージの競合は `INFO` として報告されます。

```text
ℹ [INFO] api/spec.md: アーカイブでこの仕様差分は拒否されます: api の MODIFIED に失敗しました: "### Requirement: Rate limiting" - 見つかりません
```

検証が成功した場合も、テキスト出力と JSON 出力の両方に表示されます。対象が見つからないのは、関連する別の変更がまだアーカイブされていないためかもしれません。そのため、`INFO` は `--strict` を指定した場合も終了コードへ影響しません。本仕様へ同期済みの仕様差分には、archive の既存のマージ規則が適用されます。

この検査では、archive が後から行うマージ済み仕様の検証や廃止検査は実行しません。検出事項がなくても、archive の成功が保証されるわけではありません。

マージの事前検査を開始できない場合は、理由を `INFO` として表示します。既存の検証結果と終了コードは変わりません。

検証に失敗した項目では、各問題と修正方法を表示します。

```
変更 'add-rate-limit' に問題があります
✗ [ERROR] api/spec.md: 要件には少なくとも 1 つのシナリオが必要です
次のステップ:
  - 変更に specs/ 配下の差分があることを確認（## ADDED/MODIFIED/REMOVED/RENAMED Requirements 見出しを使用）
  - 各 Requirement には少なくとも1つの #### Scenario: ブロックが必要
  - 解析済みデルタを確認: openspec show add-rate-limit --json --deltas-only
```

`--json`では、実行全体を 1 つのレポートとして表示します。

```json
{
  "items": [
    {
      "id": "add-rate-limit",
      "type": "change",
      "valid": true,
      "issues": [],
      "durationMs": 2
    }
  ],
  "summary": {
    "totals": {
      "items": 1,
      "passed": 1,
      "failed": 0
    },
    "byType": {
      "change": {
        "items": 1,
        "passed": 1,
        "failed": 0
      }
    }
  },
  "version": "1.0",
  "root": {
    "path": "/Users/you/projects/my-app",
    "source": "nearest"
  }
}
```

`issues`の各項目には、`ERROR`、`WARNING`、`INFO`のいずれかの`level`が入ります。

**終了コード**

- `0`：空の一括範囲を含め、検証した全項目が成功しました。
- `1`：項目の検証に失敗した、レポート要求が無効、`openspec/config.yaml` を読み取れないか YAML が不正、または実行に失敗しました（名前が不明、OpenSpec ルートがない場合など）。

**設定ファイルのエラー**

設定を読み取り・解析できない場合は、どの項目も検証せずに停止します。`--json` の診断コードは、ルート解決の前後で異なります。

- **ルート解決後**：`unreadable_config` または `unparseable_config` を持つ1件の `status` として報告します。`specs/` または `changes/` がある構成が該当します。
- **設定しかないディレクトリからルートを探索する場合**：ルート解決が先に失敗し、`invalid_store_pointer` を持つ1件の `status` として報告します。

### --report full|findings

明示的に指定した一括検証範囲の出力を選択します。

- **`full`**：すべての項目を出力します。これが既定値です。`--report full` を明示しても、レポートのメタデータは追加せず、既存の出力形式を維持します。
- **`findings`**：問題がある項目だけを出力します。検証には成功したものの、警告または情報がある項目も含みます。検証自体はすべての項目に対して実行され、合計、strict モードの動作、終了コードは変わりません。

```bash
openspec validate --all --report findings
openspec validate --archived --report findings --json
```

**対象範囲**

| フラグ | findings の `report.scope` |
| ------ | ------------------------- |
| `--all` | `all` |
| `--changes` | `changes` |
| `--specs` | `specs` |
| `--changes --specs`、または `--all` といずれかのフラグ | `all` |
| `--archived` | `archived` |

どちらのレポートモードも、位置引数での項目名、一括範囲の指定漏れ、アーカイブ済み範囲とアクティブ範囲の併用を拒否します。

#### findings のテキスト出力

**人間向け出力**：標準出力へ `対象範囲: <scope>（<count>件）` と合計を表示します。検出事項がある項目がない場合は次のようになります。

```text
対象範囲: all（2件）
検出事項のある項目はありません。
合計: 2件成功、0件失敗（全2件）
```

検出事項がある項目のラベル、重大度、パス、メッセージは標準エラーへ表示します。アクティブ範囲で失敗した場合は、合計の後に `詳細:` と再実行の案内を引き続き表示します。レポートの前に、既存のルート案内と進捗が表示される場合があります。

#### findings の JSON 出力

`--report findings --json` は 1 つのドキュメントを出力します。次の例では、問題のない項目が 2 件あります。

```json
{
  "report": {
    "kind": "validation-findings",
    "version": "1.0",
    "scope": "all",
    "returnedItems": 0,
    "totalItems": 2
  },
  "itemFindings": [],
  "summary": {
    "totals": { "items": 2, "passed": 2, "failed": 0 },
    "byType": {
      "change": { "items": 1, "passed": 1, "failed": 0 },
      "spec": { "items": 1, "passed": 1, "failed": 0 }
    }
  },
  "root": { "path": "/Users/you/projects/my-app", "source": "nearest" }
}
```

- **`report.kind` と `report.version`**：`validation-findings` 形式のバージョン `1.0` であることを示します。トップレベルの `version` と `items` はありません。
- **`report.returnedItems` と `report.totalItems`**：それぞれ、返したレコード数と検証した全項目数を示します。
- **`itemFindings`**：`issues` 配列が空でない項目の完全なレコードです。`ERROR`、`WARNING`、`INFO` の問題を含みます。各レコードの `id`、`type`、`valid`、`issues`、`durationMs` は維持されます。アーカイブ済み項目の `type` は `"change"` です。
- **`summary`**：返した項目だけではなく、実行全体の合計と種類別の件数です。範囲が空の場合は合計が 0 となり、終了コード 0 で終了します。
- **`root`**：完全レポートと同じ、選択されたルートのメタデータです。

**レコードの維持**：返される項目は、完全レポートでの順序と、項目または問題に追加されたフィールドを維持します。絞り込みによって、メッセージや場所（任意の `line`、`column` フィールドを含む）が書き換えられることはありません。

**コマンドの失敗**：ルート選択または項目検出に失敗した場合は、既存の `status` 診断を維持して終了コード 1 で終了します。完了済みの findings レポートや、成功を示す空のレポートは返しません。

#### 無効なレポート要求

どちらのレポートモードも、次の要求をルート選択または項目検出の前に拒否します。

- 空文字列を含む、未対応のレポート値。
- 一括処理フラグを付けた場合も含め、位置引数で指定した項目名。
- 明示的な一括範囲がない場合。
- `--archived` と `--all`、`--changes`、`--specs` のいずれかの併用。

JSON モードで要求が拒否されると、要素が 1 つの `status` 配列だけを返し、終了コード 1 で終了します。`root` やレポートのペイロードは含みません。

```bash
openspec validate --all --report bogus --json
```

```json
{
  "status": [
    {
      "severity": "error",
      "code": "invalid_validation_report_request",
      "message": "未知の検証レポート 'bogus' です。",
      "fix": "項目名を指定せず、--report full|findings を --all、--changes、--specs、--archived のいずれかと組み合わせてください。アーカイブ済みとアクティブの対象範囲は同時に指定しないでください。"
    }
  ]
}
```

人間向けモードでは、エラーを標準エラーへ表示します。値を付けずに `--report` だけを指定すると、`--json` と併用した場合も Commander の構文エラーが標準エラーへ表示され、この診断エンベロープは使われません。

#### 完全レポートを外部で絞り込む

独自の JSON 表示が必要な場合は、完全レポートを `jq` または PowerShell で絞り込みます。次のスクリプト例では、検証の終了コードとコマンドエラーのドキュメントをそのまま維持します。

Bash と `jq` の場合：

```bash
if validation_json=$(openspec validate --all --json); then
  validation_exit=0
else
  validation_exit=$?
fi
printf '%s\n' "$validation_json" |
  jq 'if has("items") then .items |= map(select(.issues | length > 0)) else . end'
exit "$validation_exit"
```

PowerShell の場合：

```powershell
$validationJson = openspec validate --all --json
$validationExit = $LASTEXITCODE
$validationReport = $validationJson | ConvertFrom-Json
if ($validationReport.PSObject.Properties.Name -contains 'items') {
  $validationReport.items = @($validationReport.items | Where-Object { $_.issues.Count -gt 0 })
}
$validationReport | ConvertTo-Json -Depth 100
exit $validationExit
```

これらの独自表示では完全レポートのキーを維持し、問題のない項目だけを除外します。完全な full-v1 レポートでも、バージョン付きの `--report findings` 形式でもありません。

## openspec archive

完了した変更をアーカイブへ移し、本仕様を更新します。

AI エージェントを使う場合は、[アーカイブスキル](skills.md#openspec-archive-change)を使ってください。CLI は固定のマージ規則を適用するため、スキルなら文脈を踏まえて調整できる仕様変更を拒否する場合があります。

**保守段階**：現在のマージ処理は不具合修正を続けます。新しいマージ機能の追加は予定していません。既存の CLI ワークフローは引き続き利用できます。今後マージ処理を置き換える予定で、互換性に影響する変更の前にスクリプトと CI 向けの移行手順を提供します。[本家の issue #2033](https://github.com/Fission-AI/OpenSpec/issues/2033)を参照してください。

```bash
openspec archive add-rate-limit -y                # 変更 1 件をアーカイブし、デルタをマージ
openspec archive add-rate-limit -y --skip-specs   # 仕様を変更せずアーカイブ
```

名前を指定しない場合は、変更の選択を求められます。非対話環境では終了コード 1 で終了し、再実行用コマンドを表示します。

**引数**

| 引数          | 内容                                                 |
| ------------- | ---------------------------------------------------- |
| `change-name` | アーカイブする変更のフォルダ名（`add-rate-limit`）。 |

**オプション**

| フラグ          | 動作                                                                                     |
| --------------- | ---------------------------------------------------------------------------------------- |
| `-y, --yes`     | 仕様更新、未完了タスク、検証省略に関するすべての確認へ「はい」と回答します。             |
| `--skip-specs`  | 本仕様を変更せずにアーカイブします。インフラ、ツール、ドキュメントだけの変更に使います。 |
| `--no-validate` | 検証を省略します。最初に確認が表示され、`-y`を付けると承認します。                       |
| `--json`        | テキストの代わりに構造化結果を表示します。仕様更新の確認には`--yes`も必要です。          |
| `--store <id>`  | 現在のプロジェクトではなく、登録済みストアを OpenSpec ルートとして使います。             |

**出力**

成功すると、タスク進捗と仕様更新のプレビューを表示し、更新を適用してアーカイブフォルダ名を表示します。

```
タスクの進捗: ✓ 完了

更新する仕様:
  api: update
openspec/specs/api/spec.md に変更を適用しています:
  + 1 追加
合計: + 1, ~ 0, - 0, → 0
仕様の更新が完了しました。
変更 'add-rate-limit' を '2026-08-11-add-rate-limit' としてアーカイブしました。
```

変更フォルダ全体を`openspec/changes/archive/2026-08-11-add-rate-limit/`へ移します。フォルダ名の先頭には実行日が付きます。各デルタは対応する本仕様へマージされます。上の ADDED 要件は`openspec/specs/api/spec.md`へ追加されます。`-y`がない場合、更新前にプレビューと確認を表示します。更新を拒否した場合も変更はアーカイブされ、仕様は変更されません。

`--json --yes`を指定した場合：

```json
{
  "archive": {
    "change": "add-rate-limit",
    "archivedAs": "2026-08-11-add-rate-limit",
    "path": "/Users/you/projects/my-app/openspec/changes/archive/2026-08-11-add-rate-limit",
    "specsUpdated": true,
    "totals": {
      "added": 1,
      "modified": 0,
      "removed": 0,
      "renamed": 0
    }
  },
  "root": {
    "path": "/Users/you/projects/my-app",
    "source": "nearest"
  }
}
```

archive は最初に変更を検証し、失敗した変更をアーカイブしません。

```
変更の差分仕様で検証エラーがありました:
  ✗ 要件には少なくとも 1 つのシナリオが必要です

検証に失敗しました。アーカイブ前にエラーを修正してください。
検証をスキップする場合（非推奨）は --no-validate を使用してください。
```

未完了タスクがある場合は警告しますが、処理を禁止しません。対話実行では続行するか確認し、`-y`を指定すると自動的に続行します。

```
タスクの進捗: 1/2 タスク
警告: 未完了タスクが 1 件ありますが --yes により続行します。
```

**終了コード**

- `0`：仕様更新の有無にかかわらず、変更をアーカイブしました。
- `1`：検証に失敗、変更名が不明、または確認が必要な状況で回答を読み取れませんでした。

## openspec new

新しい変更ディレクトリを作成します。

```bash
openspec new change add-caching                                # メタデータだけを作成
openspec new change add-search --goal "利用者がドキュメントを検索できる"  # ゴールを記録
```

`new`には`new change <name>`という 1 つのサブコマンドがあります。`openspec/changes/<name>/`を作成し、その中へ [`.openspec.yaml`メタデータファイル](configuration/change-metadata.md)だけを置きます。

```yaml
schema: spec-driven
created: 2026-08-11
```

このコマンドでは、proposal、specs、design、tasks などのアーティファクトを生成しません。アーティファクトは後で作成します。次に作成するものは`openspec status`で確認できます。

**引数**

| 引数   | 内容                                |
| ------ | ----------------------------------- |
| `name` | 変更のフォルダ名（`add-caching`）。 |

**オプション**

| フラグ                 | 動作                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------- |
| `--description <text>` | 指定した本文を含む`README.md`も変更ディレクトリへ作成します。                         |
| `--goal <text>`        | `.openspec.yaml`へ`goal:`行を保存します。                                             |
| `--schema <name>`      | 変更で使うワークフロースキーマ。既定値は、同梱される唯一のスキーマ`spec-driven`です。 |
| `--json`               | 作成した変更をテキストではなく JSON で表示します。                                    |
| `--store <id>`         | 現在のプロジェクトではなく、登録済みストアを OpenSpec ルートとして使います。          |

**出力**

```
変更 'add-caching' を作成しました: openspec/changes/add-caching/
スキーマ: spec-driven
次: openspec status --change add-caching
```

`openspec/`が見つからなければ、`new change`は現在の場所に作成し、その旨を表示します。

```
変更 'add-caching' を作成しました: openspec/changes/add-caching/
スキーマ: spec-driven
次: openspec status --change add-caching

注意: OpenSpec ルートが見つからなかったため、openspec/ に作成しました。
`openspec init` でプロジェクトのセットアップを完了してください。別のプロジェクトを意図していた場合は、このディレクトリを削除してください。
```

案内は他の人間向け出力とともに標準出力へ表示し、`--json`では表示しません。

すでに`openspec/`があるプロジェクトで`--json`を指定した場合：

```json
{
  "change": {
    "id": "add-caching",
    "path": "/Users/you/projects/my-app/openspec/changes/add-caching",
    "metadataPath": "/Users/you/projects/my-app/openspec/changes/add-caching/.openspec.yaml",
    "schema": "spec-driven"
  },
  "root": {
    "path": "/Users/you/projects/my-app",
    "source": "nearest"
  }
}
```

`openspec/`がなく`new change`が作成した場合も、JSON の構造は同じです。`root.path`は実行元ディレクトリ、`root.source`は`implicit`です。

```json
"root": {
  "path": "/Users/you/projects/my-app",
  "source": "implicit"
}
```

**終了コード**

- `0`：変更を作成しました。
- `1`：変更がすでに存在するか、スキーマが不明です。

## openspec status

1 件またはすべての進行中の変更について、アーティファクトの完了状況を表示します。

```bash
openspec status --change add-rate-limit          # チェックリスト表示
openspec status --change add-rate-limit --json   # 構造化レポート
openspec status --all                            # 進行中のすべての変更
openspec status --all --json                     # 1 つの一括レポート
```

進行中の変更がある場合は、`--change`と`--all`のどちらか一方を指定します。どちらもない場合は、変更が 1 件だけでも終了コード 1 で終了し、利用可能な変更を表示します。

```text
✖ エラー: 必須オプション --change（または進行中の全変更を対象とする --all）がありません。利用可能な変更:
  add-rate-limit
```

プロジェクトに進行中の変更がない場合は、どちらのフラグがなくても`アクティブな変更はありません。作成するには: openspec new change <name>`と表示し、終了コード 0 で終了します。`--all --json`では、同じ空の状態を`{ "changes": [], "message": "アクティブな変更はありません。", "root": ... }`と出力します。

**オプション**

| フラグ            | 動作                                                                                         |
| ----------------- | -------------------------------------------------------------------------------------------- |
| `--change <id>`   | 状況を表示する変更のフォルダ名。                                                             |
| `--all`           | 進行中のすべての変更を名前順に表示します。`--change`とは併用できません。                     |
| `--schema <name>` | `openspec/config.yaml`から自動検出したスキーマを上書きします。不明な名前はエラーになります。 |
| `--json`          | テキストの代わりに構造化レポートを表示します。                                               |
| `--store <id>`    | 現在のプロジェクトではなく、登録済みストアを OpenSpec ルートとして使います。                 |

**出力**

スキーマのアーティファクトをチェックリストで表示します。`[x]`は完了、`[ ]`は作成可能、`[-]`は依存するアーティファクトができるまでブロック中です。

```
変更: add-rate-limit
スキーマ: spec-driven
変更ルート: /Users/you/projects/my-app/openspec/changes/add-rate-limit
進捗: 2/4 アーティファクト完了

[x] proposal
[x] specs
[ ] design
[-] tasks（ブロック元: design）

次: openspec instructions design --change "add-rate-limit" --json
```

`次:`行は変更を進めるコマンドを示します。新しいセッションでも`openspec status`で再開できます。計画中は次の ready アーティファクト、計画用アーティファクトがすべて揃ったら`openspec instructions apply`を案内します。

```
[x] proposal
[x] specs
[x] design
[x] tasks

すべての計画アーティファクトが完了しました！
次: openspec instructions apply --change "add-rate-limit" --json
```

ルートがストアなら`--store <id>`を付けます。JSON の`nextSteps`と同じコマンドです。

`--json`では、アーティファクトごとの依存関係、解決済みファイルパス、推奨する次の手順も表示します。次の例は一部を省略しています。

```json
{
  "changeName": "add-rate-limit",
  "schemaName": "spec-driven",
  "isComplete": false,
  "nextSteps": [
    "Run openspec instructions design --change \"add-rate-limit\" --json before writing that artifact."
  ],
  "artifacts": [
    {
      "id": "proposal",
      "outputPath": "proposal.md",
      "status": "done",
      "requires": []
    },
    {
      "id": "design",
      "outputPath": "design.md",
      "status": "ready",
      "requires": ["proposal"]
    },
    {
      "id": "tasks",
      "outputPath": "tasks.md",
      "status": "blocked",
      "requires": ["specs", "design"],
      "missingDeps": ["design"]
    }
  ]
}
```

`--all --json`では、`changes`に変更ごとの同じ状況オブジェクトが入ります。各変更には`root`を含めず、選択したルートを外側へ 1 回だけ出力します。次の例では、上に示した変更ごとのフィールドを省略しています。

```json
{
  "changes": [
    {
      "changeName": "add-rate-limit",
      "schemaName": "spec-driven",
      "artifacts": []
    }
  ],
  "root": {
    "path": "/Users/you/projects/my-app",
    "source": "nearest"
  }
}
```

1 件の変更を読み込めなくても、一括処理は続行します。失敗した項目には`changeName`と診断用の`status`が入り、ほかの項目も出力されます。JSON モードを含め、コマンドは終了コード 1 で終了します。これにより、CI は不完全なレポートを成功として扱いません。JSON 出力は解析可能な 1 つの文書に保たれます。

**終了コード**

- `0`：要求されたすべての状況を表示しました。空の`--all`レポートも 0 です。
- `1`：変更を読み込めません。`--change`と`--all`の両方がない、または両方を指定しています。変更が存在しないか、上書きするスキーマが不明です。

## openspec instructions

アーティファクトの作成、適用、アーカイブに使う指示を表示します。エージェントはワークフロー内でこのコマンドを実行し、次の手順に使う指示を取得します。

```bash
openspec instructions proposal --change add-rate-limit   # アーティファクトの書き方
openspec instructions apply --change add-rate-limit      # 変更の実装方法
openspec instructions archive --change add-rate-limit    # アーカイブ用の入力
```

**引数**

| 引数       | 内容                                                                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `artifact` | スキーマにあるアーティファクト ID。`spec-driven`では`proposal`、`specs`、`design`、`tasks`です。予約語の`apply`と`archive`も指定できます。 |

**オプション**

| フラグ            | 動作                                                                         |
| ----------------- | ---------------------------------------------------------------------------- |
| `--change <id>`   | 指示を生成する変更。必須です。                                               |
| `--schema <name>` | スキーマを上書きします。指定しなければ`config.yaml`から自動検出します。      |
| `--json`          | テキストの代わりに構造化オブジェクトを表示します。                           |
| `--store <id>`    | 現在のプロジェクトではなく、登録済みストアを OpenSpec ルートとして使います。 |

**出力**

アーティファクト形式では、タスク、書き込み先、書き方、テンプレート、完了後に作成可能になるものを 1 つの指示ブロックへ出力します。

```
<artifact id="proposal" change="add-rate-limit" schema="spec-driven">

<task>
変更 "add-rate-limit" の proposal アーティファクトを作成してください。
変更の概要を示す最初の提案文書
</task>

<output>
書き込み先: /Users/you/projects/my-app/openspec/changes/add-rate-limit/proposal.md
</output>

<instruction>
この変更が必要な理由を明確にする提案文書を作成してください。
...
```

`apply`は、コンテキストファイル、タスク進捗、作業指示を表示します。

```
## 適用: add-rate-limit
スキーマ: spec-driven

### コンテキストファイル
- proposal: /Users/you/projects/my-app/openspec/changes/add-rate-limit/proposal.md
- specs: /Users/you/projects/my-app/openspec/changes/add-rate-limit/specs/api/spec.md
- tasks: /Users/you/projects/my-app/openspec/changes/add-rate-limit/tasks.md

### 進捗
1/3 完了

### タスク
- [x] 1.1 レート制限ミドルウェアを追加する
- [ ] 1.2 Retry-After ヘッダー付きで 429 を返す
- [ ] 1.3 バーストトラフィックのテストを追加する

### 指示
コンテキストファイルを読み、未完了タスクを進め、進捗に合わせて完了マークする。
ブロッカーや不明点があれば一旦止めて確認する。

プロジェクトコンテキストまたは操作ガイダンスは設定されていません。
```

必要なアーティファクトがない場合、`apply`は`### ⚠️ ブロック中`と不足アーティファクトを表示します。`archive`は変更名に加え、設定にあるプロジェクトコンテキストと操作ガイダンスを表示します。どちらも設定されていない場合は、その旨だけを表示します。

`--json`では、どの形式も 1 つのオブジェクトを返します。アーティファクト形式は次のフィールドから始まります。

```json
{
  "changeName": "add-rate-limit",
  "artifactId": "proposal",
  "schemaName": "spec-driven",
  "changeDir": "/Users/you/projects/my-app/openspec/changes/add-rate-limit",
  ...
```

この後に`outputPath`、`existingOutputPaths`、全文の`instruction`と`template`、`dependencies`、`unlocks`、`root`が続きます。`apply`形式には`contextFiles`、`progress`、`tasks`、`taskTrackingConfigured`、`state`（`blocked`、`ready`、`all_done`）、`instruction`が入ります。

各 `tasks` 項目には `id`、`description`、`done`、`sourcePath`、`line` が含まれます。`sourcePath` はタスクを読み取った追跡対象ファイルの絶対パス、`line` はそのチェックボックスの行番号（1から開始）です。 `description` はタスクの全文です。複数行に折り返したタスクは1行にまとめ、末尾の `\` による改行も取り除きます。

`taskTrackingConfigured`は常に真偽値です。スキーマの[`apply.tracks`](schemas/schema-yaml.md#tracks)が null 以外なら、一致するファイルがなくても`true`、それ以外は`false`です。一致した追跡対象ファイルを読めなければ、`unavailableTrackingFiles`に絶対パスの`path`とエラーの`reason`が入ります。すべて読める場合はこのフィールドを省略します。読めるファイルは`tasks`と`progress`へ集計しますが、すべて読めるまで`state`は`all_done`になりません。

**終了コード**

- `0`：指示を表示しました。
- `1`：アーティファクト、変更、スキーマが不明か、`--change`がありません。各エラーには有効な値を表示します。

## openspec templates

スキーマの各アーティファクトについて、解決済みテンプレートパスを表示します。

```bash
openspec templates          # 既定スキーマ：spec-driven
openspec templates --json   # アーティファクト ID とパスの対応
```

**オプション**

| フラグ            | 動作                                                               |
| ----------------- | ------------------------------------------------------------------ |
| `--schema <name>` | 解決するスキーマ。既定値は`spec-driven`です。                      |
| `--json`          | アーティファクト ID とテンプレートパスの対応を JSON で表示します。 |

**出力**

```
スキーマ: spec-driven
ソース: package

proposal:
  /usr/local/lib/node_modules/@ayumuwall/openspec/schemas/spec-driven/templates/proposal.md
specs:
  /usr/local/lib/node_modules/@ayumuwall/openspec/schemas/spec-driven/templates/spec.md
design:
  /usr/local/lib/node_modules/@ayumuwall/openspec/schemas/spec-driven/templates/design.md
tasks:
  /usr/local/lib/node_modules/@ayumuwall/openspec/schemas/spec-driven/templates/tasks.md
```

`ソース`はスキーマの解決元を示します。`project`はプロジェクトの`openspec/schemas/`、`user`はグローバル上書き、`package`は CLI 組み込みです。優先順位は project、user、package の順です。

```json
{
  "proposal": {
    "path": "/usr/local/lib/node_modules/@ayumuwall/openspec/schemas/spec-driven/templates/proposal.md",
    "source": "package"
  },
  "specs": {
    "path": "/usr/local/lib/node_modules/@ayumuwall/openspec/schemas/spec-driven/templates/spec.md",
    "source": "package"
  },
  "design": {
    "path": "/usr/local/lib/node_modules/@ayumuwall/openspec/schemas/spec-driven/templates/design.md",
    "source": "package"
  },
  "tasks": {
    "path": "/usr/local/lib/node_modules/@ayumuwall/openspec/schemas/spec-driven/templates/tasks.md",
    "source": "package"
  }
}
```

**終了コード**

- `0`：パスを表示しました。
- `1`：スキーマが不明です。エラーには利用可能なスキーマを表示します。

## openspec schemas

利用可能なワークフロースキーマを一覧表示します。

```bash
openspec schemas          # 名前、説明、アーティファクトの順序
openspec schemas --json   # エージェント向けの機械可読形式
```

**オプション**

| フラグ   | 動作                                   |
| -------- | -------------------------------------- |
| `--json` | エージェント向けに JSON で出力します。 |

**出力**

```
利用可能なスキーマ:

  spec-driven
    OpenSpec の既定ワークフロー - proposal → specs → design → tasks
    アーティファクト: proposal → specs → design → tasks
```

プロジェクト内のスキーマには`（プロジェクト）`、グローバル上書きには`（ユーザー上書き）`と表示します。

```json
[
  {
    "name": "spec-driven",
    "description": "OpenSpec の既定ワークフロー - proposal → specs → design → tasks",
    "artifacts": ["proposal", "specs", "design", "tasks"],
    "source": "package"
  }
]
```

**終了コード**

- `0`：スキーマを一覧表示しました。
- `1`：スキーマ一覧を読み取れませんでした。

## openspec schema

スキーマを調査、フォーク、作成します（実験的）。すべてのサブコマンドは、最初に標準エラーへ`注意: スキーマコマンドは実験的で、将来変更される可能性があります。`と表示します。

```bash
openspec schema which spec-driven          # スキーマの解決元
openspec schema fork spec-driven my-flow   # スキーマをプロジェクトへコピー
openspec schema init my-schema             # スキーマをゼロから作成
```

| サブコマンド | 動作                                                       |
| ------------ | ---------------------------------------------------------- |
| `which`      | スキーマの解決元を表示します。                             |
| `validate`   | スキーマの構造とテンプレートを検証します。                 |
| `fork`       | カスタマイズ用に既存スキーマをプロジェクトへコピーします。 |
| `init`       | プロジェクト内に新しいスキーマを作成します。               |

スキーマは次の 3 か所から解決します。最初に一致したものを使います。

| ソース    | 場所                                                                                           |
| --------- | ---------------------------------------------------------------------------------------------- |
| `project` | 現在のプロジェクトにある`openspec/schemas/`。                                                  |
| `user`    | `~/.local/share/openspec/schemas/`。`XDG_DATA_HOME`と Windows の`%LOCALAPPDATA%`も反映します。 |
| `package` | CLI に同梱されたスキーマ。`spec-driven`はここにあります。                                      |

### openspec schema which

CLI が使用するスキーマの解決元を表示します。

```bash
openspec schema which spec-driven
openspec schema which --all        # 全スキーマをソース別に表示
```

**引数**

| 引数   | 内容                                                                                             |
| ------ | ------------------------------------------------------------------------------------------------ |
| `name` | 調べるスキーマ。`--all`がなければ必須です。どちらもない場合、which は終了コード 1 で終了します。 |

**オプション**

| フラグ   | 動作                                     |
| -------- | ---------------------------------------- |
| `--all`  | 全スキーマとその解決元を一覧表示します。 |
| `--json` | 解決結果を JSON で表示します。           |

**出力**

```
スキーマ: spec-driven
ソース: package
パス: /usr/local/lib/node_modules/@ayumuwall/openspec/schemas/spec-driven
```

優先度の高いコピーがほかのコピーを隠している場合は、`上書き対象:`セクションへ隠れたコピーを表示します。`--json`を指定した場合：

```json
{
  "name": "my-flow",
  "source": "project",
  "path": "/Users/you/projects/my-app/openspec/schemas/my-flow",
  "shadows": []
}
```

名前が不明な場合は、利用可能なスキーマを表示して終了コード 1 で終了します。

### openspec schema validate

スキーマの構造とテンプレートを検証します。

```bash
openspec schema validate spec-driven   # 任意のソースにある 1 スキーマ
openspec schema validate               # プロジェクト内の全スキーマ
```

`schema.yaml`が存在して解析できること、構造がスキーマ形式に合うこと、各アーティファクトのテンプレートがスキーマの`templates/`ディレクトリ内にあること、`apply.requires`も含め依存グラフに循環や不明な参照がないことを検証します。`apply.tracks`がどのアーティファクトの`generates`とも完全一致しない場合は、どのアーティファクトの進捗か特定できないため`warning:`を表示します。警告だけでは検証は失敗しません。

**オプション**

| フラグ      | 動作                                           |
| ----------- | ---------------------------------------------- |
| `--json`    | テキストの代わりに構造化レポートを表示します。 |
| `--verbose` | 各検証手順を表示します。                       |

**出力**

```
✓ スキーマ 'spec-driven' は有効です
```

名前を指定しない場合は、`検証結果:`見出しの下へプロジェクト内の各スキーマを 1 行ずつ表示します。失敗したスキーマでは問題を一覧表示し、終了コード 1 で終了します。

```
✗ スキーマ 'my-schema' にエラーがあります:
  error: アーティファクト 'tasks' のテンプレートファイル 'tasks.md' が見つかりません
```

### openspec schema fork

既存スキーマをカスタマイズできるよう、プロジェクトへコピーします。

```bash
openspec schema fork spec-driven my-flow
```

**引数**

| 引数     | 内容                                                                                   |
| -------- | -------------------------------------------------------------------------------------- |
| `source` | コピーするスキーマ。どのソースにあるスキーマも指定できます。                           |
| `name`   | コピーの名前。kebab-case（`my-workflow`）で指定します。既定値は`<source>-custom`です。 |

**オプション**

| フラグ    | 動作                                     |
| --------- | ---------------------------------------- |
| `--force` | 出力先にある既存スキーマを上書きします。 |
| `--json`  | 結果を JSON で表示します。               |

**出力**

```
✔ 'spec-driven' を 'my-flow' に複製しました

ソース: /usr/local/lib/node_modules/@ayumuwall/openspec/schemas/spec-driven (package)
出力先: /Users/you/projects/my-app/openspec/schemas/my-flow
```

フォークは`openspec/schemas/`へ作成され、その`schema.yaml`の`name:`フィールドは新しい名前へ書き換えられます。

```
openspec/schemas/my-flow/
├── schema.yaml
└── templates/
    ├── design.md
    ├── proposal.md
    ├── spec.md
    └── tasks.md
```

出力先がすでに存在する場合は、`--force`を指定しない限りエラーになります。ソースと同じ名前でフォークすると、元のスキーマよりコピーが優先されます。

### openspec schema init

最初のテンプレートを含む新しいスキーマをプロジェクト内へ作成します。

```bash
openspec schema init my-schema --description "軽量フロー" --artifacts proposal,tasks
```

対話式ターミナルで`--description`と`--artifacts`のどちらも指定しない場合は、説明、アーティファクトのチェックリスト、プロジェクトの既定スキーマにするかを尋ねられます。非対話環境では、次の既定値を使います。

**引数**

| 引数   | 内容                                                            |
| ------ | --------------------------------------------------------------- |
| `name` | 新しいスキーマの名前。kebab-case（`my-workflow`）で指定します。 |

**オプション**

| フラグ                 | 動作                                                                                                                                                                                |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--description <text>` | スキーマの説明。既定値は`<name> 向けのカスタムワークフロースキーマ`です。                                                                                                           |
| `--artifacts <list>`   | `proposal`、`specs`、`design`、`tasks`から選ぶカンマ区切りのアーティファクト ID。既定では 4 つすべてです。                                                                          |
| `--default`            | 既存の`openspec/config.yaml`または`openspec/config.yml`へ`schema: <name>`を書き込みます。どちらもなければ`openspec/config.yaml`を作成します。新しい変更ではこのスキーマを使います。 |
| `--no-default`         | 既定スキーマにするかという質問を省略します。                                                                                                                                        |
| `--force`              | 同じ名前の既存スキーマを上書きします。                                                                                                                                              |
| `--json`               | 結果を JSON で表示します。                                                                                                                                                          |

スキーマの作成と`--default`による設定更新は 1 つの操作です。設定を検証または書き込めない場合、設定と既存スキーマのどちらも変更しません。

**出力**

```
✔ スキーマ 'my-schema' を作成しました

スキーマを作成しました: /Users/you/projects/my-app/openspec/schemas/my-schema

アーティファクト: proposal, tasks
```

ディスク上には次のファイルが作成されます。

```
openspec/schemas/my-schema/
├── schema.yaml
└── templates/
    ├── proposal.md
    └── tasks.md
```

`schema.yaml`では、選択したアーティファクトと依存関係を接続します。`tasks`を含めた場合は、`tasks.md`を追跡する`apply`フェーズも追加されます。`openspec new --schema my-schema`でこのスキーマを使えます。

## openspec store

マシンへ登録する独立した OpenSpec リポジトリ（ストア）を作成、管理します。

```bash
openspec store setup team-context --path ~/openspec/team-context   # 作成して登録
openspec store register ~/stores/design-system                     # 既存チェックアウトを登録
openspec store list                                                # 登録内容を確認
```

登録内容はマシンごとのレジストリ`~/.local/share/openspec/stores/registry.yaml`へ保存されます。`XDG_DATA_HOME`を設定している場合は`$XDG_DATA_HOME/openspec/stores/registry.yaml`です。すべてのサブコマンドで`--json`を指定でき、テキストの代わりに構造化レポートを表示します。サブコマンドなし、または不明なサブコマンドで`openspec store`を実行すると、サブコマンド一覧を表示して終了コード 1 で終了します。

| サブコマンド               | 動作                                                       |
| -------------------------- | ---------------------------------------------------------- |
| `setup [id]`               | ストアフォルダを作成して登録します。                       |
| `register [path]`          | 既存のストアフォルダを登録します。                         |
| `unregister <id>`          | 登録を解除します。フォルダはディスクに残します。           |
| `remove <id>`              | 登録を解除し、フォルダを削除します。                       |
| `list`（エイリアス：`ls`） | 登録済みストアを一覧表示します。                           |
| `doctor [id]`              | 登録済みストアの登録、メタデータ、Git の状態を確認します。 |

### openspec store setup

ストアフォルダを作成して登録します。

```bash
openspec store setup team-context --path ~/openspec/team-context
```

対話式ターミナルでは、不足している名前と場所を尋ね、作成前に確認します。非対話環境で名前または`--path`がない場合は、指定するフラグを表示して終了コード 1 で終了します。登録済みストアへ setup を再実行すると、`登録状態: 登録済み`と表示します。

`--path`が別の Git リポジトリ内にあると、リポジトリの入れ子を防ぐため`store_setup_inside_git_repo`と終了コード 1 を返します。`--no-init-git`ではリポジトリを作らないため、この検査を省略します。ホーム自体を dotfiles 用の Git リポジトリにしていて`~/openspec/<id>`へストアを置きたい場合に使えます。

**引数**

| 引数 | 内容                                      |
| ---- | ----------------------------------------- |
| `id` | ストア名。`--store`へ渡す ID になります。 |

**オプション**

| フラグ           | 動作                                                                   |
| ---------------- | ---------------------------------------------------------------------- |
| `--path <path>`  | ストアを置くフォルダ。`~`を展開します。                                |
| `--init-git`     | Git リポジトリを初期化し、最初のコミットを作成します。既定の動作です。 |
| `--no-init-git`  | Git 操作をすべて省略します。init も最初のコミットも実行しません。      |
| `--remote <url>` | 正式な clone 元として`store.yaml`へ記録する URL。                      |

**出力**

```
ストア準備完了: team-context
場所: /Users/you/stores/team-context
OpenSpec ルート: 準備完了
登録状態: 登録しました

次に、通常の OpenSpec コマンドをこのストアに対して実行します。例:
  openspec new change <change-id> --store team-context
共有方法: 通常の Git リポジトリと同じように commit / push してください。
```

`--json`では、作成したものと登録場所を表示します。

```json
{
  "store": {
    "id": "design-system",
    "root": "/Users/you/stores/design-system",
    "metadata_path": "/Users/you/stores/design-system/.openspec-store/store.yaml"
  },
  "registry": {
    "path": "/Users/you/.local/share/openspec/stores/registry.yaml",
    "registered": true,
    "already_registered": false
  },
  "git": {
    "is_repository": true,
    "initialized": true,
    "committed": true
  },
  "created_files": [
    "openspec/",
    "openspec/specs/",
    "openspec/changes/",
    "openspec/changes/archive/",
    "openspec/config.yaml",
    "openspec/specs/.gitkeep",
    "openspec/changes/archive/.gitkeep",
    ".openspec-store/store.yaml"
  ],
  "status": []
}
```

### openspec store register

clone したチームメンバーのストアなど、既存のストアフォルダを登録します。

```bash
openspec store register ~/stores/design-system
```

フォルダには正常な`openspec/`ルートが必要です。`.openspec-store/store.yaml`があれば、記録済み ID を使います。なければ、メタデータの作成前に確認します。非対話環境では`--yes`を指定してください。1 台のマシンへ登録できるのは、ストア ID ごとに 1 つのチェックアウトだけです。同じ ID で別のパスを登録するか、同じパスへ別の ID を登録すると、終了コード 1 で終了します。

**引数**

| 引数   | 内容                                                |
| ------ | --------------------------------------------------- |
| `path` | 登録するストアフォルダ。`~`を展開します。必須です。 |

**オプション**

| フラグ      | 動作                                                                     |
| ----------- | ------------------------------------------------------------------------ |
| `--id <id>` | ストア ID。既定値はメタデータにある ID またはフォルダ名です。            |
| `--yes`     | 正常な OpenSpec ルートへストア識別メタデータを作成することを承認します。 |

**出力**

```
ストアを登録しました: design-system
場所: /Users/you/stores/design-system
OpenSpec ルート: 準備完了
登録状態: 登録しました
```

`--json`では`store setup --json`と同じ構造の文書を表示します。

### openspec store unregister

登録を解除します。フォルダはディスクに残します。

```bash
openspec store unregister design-system
```

```
ストアの登録を解除しました: design-system
ファイルは保持しました: /Users/you/stores/design-system
```

### openspec store remove

登録を解除し、フォルダを削除します。

```bash
openspec store remove design-system --yes
```

対話実行では、削除前に確認します。`--json`を指定するか非対話環境で実行する場合、削除には`--yes`が必要です。

```
エラー: 非対話でストアファイルを削除するには --yes を指定してください。
修正: openspec store remove design-system --yes
```

フォルダに一致するストアメタデータがない場合や、内部に別の登録済みストア（Git サブモジュールなど）がある場合、remove は何も削除せず終了コード 1 で終了します。入れ子のストアでは`store_remove_contains_registered_store`を返します。先に`openspec store unregister <nested-id>`を実行するか、ファイルを残して登録だけ解除する`openspec store unregister <id>`を使ってください。

**オプション**

| フラグ  | 動作                                                 |
| ------- | ---------------------------------------------------- |
| `--yes` | ローカルのストアフォルダを削除することを承認します。 |

**出力**

```
ストアを削除しました: design-system
削除しました: /Users/you/stores/design-system
```

### openspec store list

登録済みストアを一覧表示します。`ls`はエイリアスです。

```bash
openspec store list
```

```
OpenSpec ストア (2)

ID              場所
design-system   /Users/you/stores/design-system
team-context    /Users/you/stores/team-context
```

登録がない場合は`登録済みのストアはありません。`と、次に実行する setup、register コマンドを表示します。

### openspec store doctor

登録済みストアの登録、メタデータ、Git の状態を確認します。

```bash
openspec store doctor                # 登録済みの全ストア
openspec store doctor team-context   # 1 つのストア
```

**出力**

```
ストア診断

team-context
  場所: /Users/you/stores/team-context
  OpenSpec ルート: ok
  メタデータ: ok
  Git: リポジトリ検出済み (コミット: あり, 未コミット変更: なし, remote: なし)
  問題: なし
```

**終了コード**

- `0`：レポートを表示しました。ストアに問題がある場合も 0 です。
- `1`：不明なストア ID などにより、レポートを実行できませんでした。

## openspec doctor

解決済み OpenSpec ルートの関連状態を診断します。

```bash
openspec doctor                       # カレントディレクトリから最も近い上位の openspec/ ルート
openspec doctor --store team-context  # 登録済みストアをルートに指定
```

doctor は読み取り専用です。clone、同期、修復は行いません。ルートが正常か、`openspec/config.yaml`で宣言した各参照をこのマシンで解決できるかを表示します。カレントディレクトリより上にルートがなく、`--store`も指定していない場合は、登録済みストアを表示して終了コード 1 で終了します。

**オプション**

| フラグ         | 動作                                                                         |
| -------------- | ---------------------------------------------------------------------------- |
| `--store <id>` | 現在のプロジェクトではなく、登録済みストアを OpenSpec ルートとして使います。 |
| `--json`       | 状態レポートを JSON で表示します。                                           |

**出力**

```
診断

ルート
  場所: /Users/you/projects/my-app
  OpenSpec ルート: ok

参照
  - team-context: ok (/Users/you/stores/team-context)
```

`--store`を指定すると、そのストアがルートになり、ストア行も表示します。

```
OpenSpec ルートを使用: team-context (/Users/you/stores/team-context)
診断

ルート
  場所: /Users/you/stores/team-context
  OpenSpec ルート: ok
  ストア: team-context (メタデータ ok)

参照
  (宣言なし)
```

```json
{
  "root": {
    "path": "/Users/you/projects/my-app",
    "source": "nearest",
    "healthy": true,
    "status": []
  },
  "store": null,
  "references": [
    {
      "store_id": "team-context",
      "root": "/Users/you/stores/team-context",
      "status": []
    }
  ],
  "status": []
}
```

**終了コード**

- `0`：レポートを表示しました。問題が含まれる場合も 0 です。
- `1`：ルートを解決できないか、`--store`の ID が不明です。ルートを解決できないのは、カレントディレクトリより上に`openspec/`がなく、`--store`も指定していない場合です。

## openspec context

解決済み OpenSpec ルートの作業コンテキストを表示します。ルートと、`openspec/config.yaml`で宣言した全参照ストアが対象です。各参照には取得コマンドも表示します。

```bash
openspec context                       # カレントディレクトリから最も近い上位の openspec/ ルート
openspec context --store team-context  # 登録済みストアをルートに指定
openspec context --json                # エージェント向け概要
```

このマシンで解決できない参照は、`このマシンでは利用できません`セクションへ修正方法とともに表示します。

**オプション**

| フラグ                    | 動作                                                                         |
| ------------------------- | ---------------------------------------------------------------------------- |
| `--store <id>`            | 現在のプロジェクトではなく、登録済みストアを OpenSpec ルートとして使います。 |
| `--json`                  | エージェント向け概要を JSON で表示します。                                   |
| `--code-workspace <path>` | この作業セットの VS Code ワークスペースファイルも書き出します。              |
| `--force`                 | 既存の`--code-workspace`ファイルを上書きします。                             |

**出力**

```
my-app の作業コンテキスト (/Users/you/projects/my-app)

OpenSpec ルート
  my-app  /Users/you/projects/my-app

参照先ストア
  team-context  /Users/you/stores/team-context
    取得: openspec show <spec-id> --type spec --store team-context
```

`--store`を指定した場合は、そのストアだけが作業セットになります。

```
OpenSpec ルートを使用: team-context (/Users/you/stores/team-context)
team-context の作業コンテキスト (/Users/you/stores/team-context)

OpenSpec ルート
  team-context  /Users/you/stores/team-context

参照は宣言されていません。作業セットはこのルートのみです。
```

```json
{
  "root": {
    "path": "/Users/you/projects/my-app",
    "source": "nearest",
    "role": "openspec_root"
  },
  "members": [
    {
      "role": "referenced_store",
      "id": "team-context",
      "path": "/Users/you/stores/team-context",
      "fetch": "openspec show <spec-id> --type spec --store team-context",
      "status": []
    }
  ],
  "status": []
}
```

**ワークスペースファイルの書き出し**

`--code-workspace`は、指定したパスへ VS Code ワークスペースファイルを書き出します。ルート用フォルダが 1 つ、利用可能な各参照ストア用の`ref:<id>`フォルダが 1 つずつ入ります。利用できない参照は省略し、概要行に名前を表示します。概要は`/Users/you/projects/my-app/openspec.code-workspace を書き込みました (2 フォルダー)`の形式です。概要を標準エラーへ出すため、`--json`の標準出力は 1 つの JSON 文書に保たれます。既存ファイルがある場合は、`--force`を指定しない限り終了コード 1 で終了します。

```json
{
  "folders": [
    {
      "name": "my-app",
      "path": "/Users/you/projects/my-app"
    },
    {
      "name": "ref:team-context",
      "path": "/Users/you/stores/team-context"
    }
  ]
}
```

**終了コード**

- `0`：レポートを表示しました。
- `1`：ルートを解決できないか、`--code-workspace`の書き込みを拒否しました。

## openspec workset

個人用の作業ビューを作成、保存、表示します。workset は、一緒に作業するフォルダへ名前を付けて保存した一覧です。

```bash
openspec workset create checkout --member ~/projects/checkout-api --member web=~/projects/checkout-web
openspec workset list
openspec workset remove checkout --yes
```

| サブコマンド    | 動作                                                                                            |
| --------------- | ----------------------------------------------------------------------------------------------- |
| `create [name]` | 選択したフォルダの作業ビューへ名前を付けて保存します。                                          |
| `list`、`ls`    | 保存済み workset とそのメンバーを表示します。                                                   |
| `open <name>`   | 保存済み workset をツールで開きます。エディタウィンドウまたはエージェントセッションが対象です。 |
| `remove <name>` | 保存済み workset を削除します。メンバーフォルダには触れません。                                 |

workset はローカルだけに保存されます。

- 状態は 1 つのフォルダへ保存されます。通常は`~/.local/share/openspec/worksets/`、設定時は`$XDG_DATA_HOME/openspec/worksets/`、Windows では`%LOCALAPPDATA%\openspec\worksets\`です。
- メンバーフォルダには何も書き込まず、コミットや共有も行いません。
- 状態フォルダを削除すると、workset の全データが削除されます。

### openspec workset create

フォルダの作業ビューへ名前を付けて保存します。

```bash
openspec workset create checkout \
  --member ~/projects/checkout-api \
  --member web=~/projects/checkout-web
```

対話式ターミナルでは、フラグで指定していない情報を順に尋ねます。名前、各フォルダ、ツールを選んだ後、すぐに workset を開くか確認します。非対話環境で名前またはメンバーがない場合はエラーです。保存済みの名前は常にエラーになるため、先に削除してください。

**引数**

| 引数   | 内容                                                                                       |
| ------ | ------------------------------------------------------------------------------------------ |
| `name` | workset 名。小文字、数字、単一のハイフンからなる kebab-case です。非対話環境では必須です。 |

**オプション**

| フラグ              | 動作                                                                                                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--member <member>` | メンバーフォルダを`<path>`または`<name>=<path>`で指定します。複数回指定でき、最初の項目が主メンバーになります。パスには既存フォルダが必要です。ラベルの既定値はフォルダ名です。 |
| `--tool <id>`       | workset を開く優先ツール。組み込み ID は`code`（VS Code）と`cursor`（Cursor）です。`claude`と`codex`は一時的に無効です。                                                        |
| `--json`            | 保存した workset を JSON で表示します。                                                                                                                                         |

**出力**

```
ワークセット 'checkout' をこのマシンに保存しました（メンバー 2 件）。
いつでも次のコマンドで開けます: openspec workset open checkout
```

### openspec workset list

保存済み workset とそのメンバーを名前順に表示します。

```bash
openspec workset list   # エイリアス：ls
```

**オプション**

| フラグ   | 動作                           |
| -------- | ------------------------------ |
| `--json` | workset を JSON で表示します。 |

**出力**

workset ごとに 1 ブロックを表示します。名前、設定されている場合はツール、その後に各メンバーを`name  path`形式で表示します。保存済み workset がない場合は、「保存済みのワークセットはありません。」と`openspec workset create`の案内を表示します。

```
checkout
  checkout-api  /Users/you/projects/checkout-api
  web           /Users/you/projects/checkout-web
checkout-tool  (opens in VS Code)
  checkout-api  /Users/you/projects/checkout-api
```

`--json`を指定した場合：

```json
{
  "worksets": [
    {
      "name": "checkout",
      "members": [
        {
          "name": "checkout-api",
          "path": "/Users/you/projects/checkout-api"
        },
        {
          "name": "web",
          "path": "/Users/you/projects/checkout-web"
        }
      ]
    }
  ],
  "status": []
}
```

### openspec workset open

保存済み workset をツールで開きます。エディタツール（`code`、`cursor`）では`.code-workspace`ファイルを生成し、ウィンドウを開いてからコマンドが終了します。CLI エージェントツール（`claude`、`codex`）では、全メンバーを接続してターミナルを引き継ぐ予定です。この処理の見直し中は一時的に無効なため、現在 workset を開けるのは IDE だけです。

```bash
openspec workset open checkout                # 保存済みツール、またはプロンプトで選択
openspec workset open checkout --tool cursor  # 今回だけ指定したツールを使用
```

**引数**

| 引数   | 内容           |
| ------ | -------------- |
| `name` | 開く workset。 |

**オプション**

| フラグ        | 動作                             |
| ------------- | -------------------------------- |
| `--tool <id>` | 今回だけ、このツールで開きます。 |

`--tool`も保存済みツールもない場合は、インストール済みツールの選択を求められます。非対話環境では終了コード 1 で終了します。

- 存在しないメンバーフォルダは、警告を表示して省略します。主メンバーがなければ、次の利用可能なメンバーが今回の主メンバーになります。利用可能なメンバーフォルダが 1 つもなければ失敗します。
- `--json`は使用できません。open はターミナルをツールへ引き渡すため、JSON モードがありません。
- 起動に失敗した場合は、手動で開くためのワークスペースファイルのパスとメンバー一覧をエラーの最後に表示します。

**終了コード**

- ツールの終了コードをそのまま返します。シグナルの場合は`128+n`となり、Ctrl+C では`130`です。
- `1`：workset が不明、利用可能なメンバーフォルダがない、または使用できるツールがありません。

### openspec workset remove

保存済み workset と、生成済みの`.code-workspace`ファイルを削除します。メンバーフォルダには触れません。

```bash
openspec workset remove checkout --yes
```

対話式ターミナルでは workset を表示し、削除前に確認します。`--json`を指定するか非対話環境で実行する場合は`--yes`が必要で、なければ終了コード 1 で終了します。

**オプション**

| フラグ   | 動作                           |
| -------- | ------------------------------ |
| `--yes`  | 非対話での削除を承認します。   |
| `--json` | 削除結果を JSON で表示します。 |

**出力**

```
ワークセット 'checkout' を削除しました。メンバーフォルダーは変更していません。
```

## openspec version

実行中の OpenSpec のバージョンと、このコピーのインストール方法を表示します。

```bash
openspec version                 # ローカルのバージョンとインストール情報
openspec version --json          # 構造化されたローカル情報
openspec version --check         # 更新も確認
openspec version --check --json  # ローカル情報と更新情報を構造化して表示
```

`--check` がなければネットワーク通信を行わず、ローカルの情報だけを表示します。OpenSpec プロジェクトの外でも動作します。既存の `openspec --version` は、バージョン番号だけを表示する最短の形式として引き続き使えます。

**オプション**

| フラグ | 動作 |
|---|---|
| `--json` | テキストの代わりに、形式のバージョンを含む1つの JSON 文書を表示します。 |
| `--check` | 新しいリリースを確認します。npm・プロジェクト・ソースからの導入では設定済み npm レジストリ、単体実行版では GitHub Releases を確認します（後述）。 |

**出力**

npm でグローバルインストールした場合：

```text
OpenSpec 1.13.2 (npm, global)
```

インストール範囲は `global`、`project`、npx などの一時実行環境を表す `temporary`、チェックアウトを表す `source`、[単体実行版](../start/installation.md#install)を表す `standalone` です。判別できない情報は推測せず省略します。

`--json` では、不明な情報を明示的な `null` として保持します。

```json
{
  "schemaVersion": 1,
  "version": "1.13.2",
  "install": {
    "location": "/opt/homebrew/lib/node_modules/@ayumuwall/openspec",
    "packageManager": "npm",
    "scope": "global"
  }
}
```

`--check` で更新が見つかると、最新バージョンを追加します。そのインストール方法に適した安全な更新コマンドを特定できる場合は、コマンドも表示します。

```text
OpenSpec 1.13.2 (npm, global)
更新があります: 1.14.0
  npm install -g @ayumuwall/openspec@latest
```

```json
{
  "schemaVersion": 1,
  "version": "1.13.2",
  "install": {
    "location": "/opt/homebrew/lib/node_modules/@ayumuwall/openspec",
    "packageManager": "npm",
    "scope": "global"
  },
  "update": {
    "status": "available",
    "latest": "1.14.0",
    "command": "npm install -g @ayumuwall/openspec@latest",
    "canSelfUpgrade": true
  }
}
```

更新状態の値：

| 状態 | 意味 |
|---|---|
| `available` | 実行中より新しい安全なバージョンをインストールできます。 |
| `current` | 確認が完了し、新しいバージョンは見つかりませんでした。 |
| `disabled` | `OPENSPEC_NO_UPDATE_CHECK` が設定されているか、npm 版でレジストリの上書きが拒否されました。`latest` は `null` です。 |
| `offline` | レジストリまたは GitHub を利用できない、レート制限などで要求が拒否された、または使えない応答が返りました。`latest` は `null` です。 |

単体実行版の更新コマンドは `openspec install` です。このコマンドで取得できる版に合わせ、GitHub で `SHA256SUMS` が添付された最新の安定版を確認します。公開直後でファイルが未添付の版は案内しません。npm レジストリ設定はこの確認に影響しません。

`--check` は明示的な要求なので、テレメトリーが無効（`DO_NOT_TRACK`、`OPENSPEC_TELEMETRY=0`、`telemetry.enabled: false`）な場合や CI でも実行します。無効にするのは `OPENSPEC_NO_UPDATE_CHECK` が設定されている場合、または npm 版で HTTPS 以外のレジストリ上書きが拒否された場合だけです。`openspec update` のバックグラウンド確認は、これらの条件すべてで引き続き停止します。更新情報は参考情報のため、無効またはオフラインでも終了コードは0です。このコマンドは OpenSpec を更新しません。`canSelfUpgrade` は、既存の `openspec update` の処理でこのコピーを安全に更新できるかを示すだけです。

**終了コード**

- `0`：ローカル情報を表示しました。更新確認が無効またはオフラインの場合も含みます。
- `1`：未対応の `--upgrade` オプションなど、コマンドの構文が不正です。

## openspec install

単体実行版の `openspec` をインストールします。npm・Homebrew 版からの切り替えにも、単体実行版の更新にも使えます。

```bash
openspec install          # 最新リリース
openspec install 1.15.0   # バージョンを指定
```

[インストールスクリプト](../start/installation.md#install)が、配布ファイルがすべて揃った最新リリースと実行環境に合うファイルを選び、そのリリースの `SHA256SUMS` と照合します。

- **パッケージマネージャー版から**：`~/.local/bin`（Windows は `%LOCALAPPDATA%\Programs\openspec`）へ導入し、`npm uninstall -g @ayumuwall/openspec` など旧版を削除するコマンドを表示します。自動では削除しません。
- **単体実行版から**：実行中のファイルを同じ場所・同じ名前で置き換えます。

完了後に `openspec` がどのコピーを実行するか表示します。PATH の前方にパッケージマネージャー版がある場合、それを削除するまでそちらが使われます。

**引数**

| 引数 | 内容 |
|---|---|
| `version` | `1.15.0` などのリリースバージョン。省略時は最新版です。 |

`OPENSPEC_INSTALL_DIR` と `OPENSPEC_INSTALL_NAME` で別の保存先・ファイル名を選べます。

**終了コード**

- `0`：インストール成功。
- `1`：リリースバージョンの形式が不正、またはダウンロード・インストール失敗。現在のコピーは保持します。

## openspec feedback

OpenSpec に関するフィードバックを送信します。

```bash
openspec feedback "validate の出力を確認しづらい"
openspec feedback "Windows で archive が失敗する" --body "手順: init、propose、archive。エラー: EPERM。"
```

CLI は `gh` CLI を介して、メッセージを `ayumuwall/OpenSpec-J` リポジトリの GitHub Issue として登録します。タイトルは `Feedback: <message>` です。本文はバグ報告フォームの見出しに沿い、`発生したこと` にメッセージ、`詳細` に `--body` の内容を入れます。`最短の再現手順` には、CLI が補完できない再現手順の追記を求める案内を入れます。フッターには CLI バージョン、プラットフォーム、タイムスタンプを追加します。Issue には `feedback` ラベルが付きます。ラベルがない場合は、ラベルなしで再試行し、その旨を表示します。

**引数**

| 引数      | 内容                                                   |
| --------- | ------------------------------------------------------ |
| `message` | 1 行の要約です。Issue のタイトルになります。必須です。 |

**オプション**

| フラグ          | 動作                                   |
| --------------- | -------------------------------------- |
| `--body <text>` | Issue の本文に詳しい説明を追加します。 |

**出力**

成功時：

```
✓ フィードバックを送信しました！
Issue URL（課題 URL）: https://github.com/ayumuwall/OpenSpec-J/issues/1234
```

`gh` が未インストールか未ログインの場合は送信しません。`--- 整形済みフィードバック ---` と `--- フィードバック終わり ---` の間に内容を表示し、タイトル、発生したこと（メッセージと `--body`）、CLI バージョン、環境（プラットフォームと Node バージョン）を入力したバグ報告フォームへのリンクを表示します。残りの項目はブラウザーで記入してください。未ログインの場合は `自動送信するには: gh auth login` も表示します。

**終了コード**

- `0`：Issue を作成した、または手動送信への切り替えを実行した（`gh`がない、または`gh`にログインしていない）。
- `1`：メッセージが指定されていない。
- `gh`自身の終了コード：認証後に`gh`が失敗した（ネットワーク、レート制限、Issue の無効化など）。CLI は終了前にフィードバックと手動送信用 URL を再表示します。

## openspec completion

シェル補完をインストールまたは生成します。

```bash
openspec completion install        # シェルを検出し、インストールして設定
openspec completion generate zsh   # スクリプトを標準出力へ表示
```

対応シェルは`zsh`、`bash`、`fish`、`powershell`です。各サブコマンドはシェルを任意の引数として受け取ります。省略すると、CLI が環境からシェルを検出します。

| サブコマンド        | 動作                                                     |
| ------------------- | -------------------------------------------------------- |
| `generate [shell]`  | 補完スクリプトを標準出力に表示します。                   |
| `install [shell]`   | スクリプトを書き込み、シェルの起動ファイルを設定します。 |
| `uninstall [shell]` | スクリプトと設定ブロックを削除します。                   |

Nix flake パッケージは Bash、Fish、Zsh の補完を標準の場所へ配置するため、`install`は不要です（[インストール](../start/installation.md#nix)）。

### openspec completion generate

スクリプトを表示します。ファイルには何も書き込みません。

```
#compdef openspec

# Zsh completion script for OpenSpec CLI
# Auto-generated - do not edit manually

_openspec() {
  local context state line
  typeset -A opt_args
...
```

### openspec completion install

スクリプトを書き込み、シェル設定を編集します。設定内容は`# OPENSPEC:START`と`# OPENSPEC:END`のマーカー間に入ります。既存のスクリプトは先に`.backup-<timestamp>`としてバックアップします。

| シェル     | スクリプトの場所                                      | 編集する設定                      |
| ---------- | ----------------------------------------------------- | --------------------------------- |
| zsh | `~/.zsh/completions/_openspec` | `ZDOTDIR` が絶対パスなら `$ZDOTDIR/.zshrc`、それ以外は `~/.zshrc` |
| bash       | `~/.local/share/bash-completion/completions/openspec` | `~/.bashrc`                       |
| fish       | `~/.config/fish/completions/openspec.fish`            | なし。fish が自動で読み込みます。 |
| powershell | プロファイルと同じ場所の`OpenSpecCompletion.ps1`      | `$PROFILE`                        |

Oh My Zsh がインストールされている場合、スクリプトは代わりに`$ZSH_CUSTOM/completions/_openspec`へ配置されます（既定は`~/.oh-my-zsh/custom/completions/_openspec`）。

相対パスや `~` で始まる `ZDOTDIR` は無視し、`~/.zshrc` を編集します。スクリプトが最新でも、install を再実行すると zsh が読み込む `.zshrc` へブロックを追加します。

**オプション**

| フラグ      | 動作                                                               |
| ----------- | ------------------------------------------------------------------ |
| `--verbose` | インストール先、バックアップ先、編集した設定ファイルも表示します。 |

**出力**

```
✓ 補完スクリプトをインストールし、.zshrc の設定が完了しました

シェルを再起動するか、exec zsh を実行してください。
```

### openspec completion uninstall

スクリプトと、マーカーで囲まれた設定ブロックを削除します。設定を変更する前に確認します（既定は No）。

zsh では install が編集する `.zshrc` を処理します。旧版が `ZDOTDIR` 使用時に `~/.zshrc` へブロックを残していた場合は、そちらも削除します。削除できないブロックがある場合は、ファイル名を表示し終了コード1で終了します。

**オプション**

| フラグ      | 動作               |
| ----------- | ------------------ |
| `-y, --yes` | 確認を省略します。 |

**出力**

```
✓ 補完スクリプトを削除しました: /Users/you/.zsh/completions/_openspec. ~/.zshrc から OpenSpec の設定を削除しました
```

**終了コード**

- `0`：スクリプトを生成、インストール、または削除した。アンインストールを取り消した場合も 0 で終了します。
- `1`：シェルが未対応または検出できない、あるいはインストールまたはアンインストールの処理に失敗した。

## openspec change

`show`、`list`、`validate`を名詞から始める非推奨形式です。実行するたびに警告と動詞先行コマンドを表示した後、処理を続行します。

```
警告: "openspec change ..." コマンドは非推奨です。動詞から始まるコマンド（例: "openspec list", "openspec validate --changes"）を使用してください。
警告: "openspec change list" は非推奨です。"openspec list" を使ってください。
add-rate-limit
```

| 非推奨                            | 代わりに使うコマンド                                                |
| --------------------------------- | ------------------------------------------------------------------- |
| `openspec change show <name>`     | `openspec show <name>`                                              |
| `openspec change list`            | `openspec list`                                                     |
| `openspec change validate <name>` | `openspec validate <name>`（全変更：`openspec validate --changes`） |

各フラグは、動詞先行コマンドの節で説明しています。

## openspec spec

`show`、`list`、`validate`を名詞から始める非推奨形式です。実行するたびに警告と動詞先行コマンドを表示した後、処理を続行します。

```
警告: "openspec spec ..." コマンドは非推奨です。"openspec show" や "openspec validate --specs" など動詞先行のコマンドを使ってください。
api
```

| 非推奨                        | 代わりに使うコマンド                                            |
| ----------------------------- | --------------------------------------------------------------- |
| `openspec spec show <id>`     | `openspec show <id>`                                            |
| `openspec spec list`          | `openspec list --specs`                                         |
| `openspec spec validate <id>` | `openspec validate <id>`（全仕様：`openspec validate --specs`） |

各フラグは、動詞先行コマンドの節で説明しています。
