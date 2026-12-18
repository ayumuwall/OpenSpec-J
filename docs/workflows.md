# ワークフロー

このガイドでは、OpenSpec の一般的なワークフローパターンと、それぞれをいつ使うかを説明します。基本的なセットアップは [はじめに](getting-started.md)、コマンドリファレンスは [コマンド](commands.md) を参照してください。

## 設計思想：必要な操作をその都度選ぶ

従来のワークフローでは、計画、実装、完了というフェーズを通過する必要があります。しかし、実際の仕事は枠にきちんと収まるものではありません。

OPSX は異なるアプローチを採用しています。

```text
従来型（フェーズ固定）:

  計画 ────────► 実装 ────────► 完了
      │                    │
      │   「戻れない」       │
      └────────────────────┘

OPSX（必要に応じて操作を選択）:

  proposal ──► specs ──► design ──► tasks ──► implement
```

**重要な原則:**

- **フェーズではなくアクション** - コマンドは実行できるものであり、行き詰まっているステージではありません
- **依存関係から次にできることが分かります** - 次に実行できる操作が分かりますが、どの操作を選ぶかは自由です

> **カスタマイズ:** OPSX ワークフローは、アーティファクトの順序を定義するスキーマによって動きます。カスタムスキーマの作成については、[カスタマイズ](customization.md) を参照してください。

## ワークフローの全体像

デフォルトのワークフローでも、作業の順序を柔軟に変えられます。探索と検証は任意であり、実装中に新しい事実が分かればいつでも計画アーティファクトを更新できます。

```mermaid
flowchart TD
    Idea["アイデアまたは問題"] --> Explore["/opsx:explore<br/>（任意）"]
    Idea --> Propose["/opsx:propose"]
    Explore --> Propose
    Propose --> Review{"計画アーティファクトは<br/>準備完了か？"}
    Review -->|"洗練"| Update["/opsx:update"]
    Update --> Review
    Review -->|"実装"| Apply["/opsx:apply"]
    Apply -->|"計画が変わった"| Update
    Apply --> Archive["/opsx:archive"]
    Apply --> Verify["/opsx:verify<br/>（任意、カスタム選択）"]
    Apply --> Sync["/opsx:sync<br/>（アーカイブ前に任意）"]
    Verify --> Verified{"アーカイブの準備完了か？"}
    Verified -->|"実装を修正"| Apply
    Verified -->|"計画を改訂"| Update
    Verified -->|"準備完了"| Sync
    Verified -->|"準備完了"| Archive
    Sync --> Archive
```

AI アシスタントがワークフローを進め、CLI は決定的なスキャフォールド、状態、アーティファクト指示を提供します:

```mermaid
sequenceDiagram
    actor Human as ユーザー
    participant Assistant as AI アシスタント
    participant CLI as OpenSpec CLI
    participant Files as 計画・実装ファイル

    Human->>Assistant: /opsx:propose "変更"
    Assistant->>CLI: openspec new change
    CLI->>Files: 変更メタデータをスキャフォールド
    Assistant->>CLI: 状態とアーティファクト指示を要求
    CLI-->>Assistant: 作成順序、パス、テンプレート
    Assistant->>Files: スキーマ定義済み計画アーティファクトを書く
    Assistant-->>Human: アーティファクトをレビューへ提示

    Human->>Assistant: /opsx:apply
    Assistant->>CLI: apply 指示を要求
    CLI-->>Assistant: コンテキストファイルとタスク状態
    Assistant->>Files: タスクを実装し、チェックボックスを更新
    Assistant-->>Human: 実装状態を報告

    Human->>Assistant: /opsx:archive
    Assistant->>CLI: archive 入力とアーティファクト状態を要求
    CLI-->>Assistant: 計画パスとアーティファクト完了状態
    Assistant->>Files: タスク状態を読み、delta spec を比較
    opt Delta spec が存在
        Assistant-->>Human: アーカイブ前に同期するよう提案
        alt 同期を承認
            Human->>Assistant: 同期を確認
            Assistant->>Files: delta spec を本仕様へマージ
        else 同期をスキップ
            Human->>Assistant: 同期せずアーカイブ
        end
    end
    Assistant->>Files: 変更をアーカイブへ移動
    Assistant-->>Human: アーカイブ先と同期結果を報告

    Note over Human,CLI: CLI の代替: openspec archive change-name --yes は確認プロンプトをスキップします。検証、delta spec の適用、アーカイブは引き続き実行します
```

## 2 つのモード

### デフォルトのクイック パス (`core` プロファイル)

新規インストールのデフォルトは `core` で、以下が提供されます。
- `/opsx:explore`
- `/opsx:propose`
- `/opsx:apply`
- `/opsx:update`
- `/opsx:sync`
- `/opsx:archive`

一般的なフロー:

```text
/opsx:explore ──► /opsx:propose ──► /opsx:apply ──► /opsx:sync ──► /opsx:archive
  (任意)
```

#### まず探索から始める習慣をつける

`/opsx:explore` はデフォルトのプロファイルの一部であり、高度なアドオンではありません。これは、問題はあるが計画がまだないときに行う行動であり、AI アシスタントを使用すると、ほとんどの場合そうなります。

```text
You: /opsx:explore

AI:  何を調べたいですか？

You: 検索結果が古い気がします。キャッシュなのか、
     インデックスなのか、クエリ自体なのか分かりません。

AI:  確認します... [検索サービスとキャッシュ層を読む]
     原因はインデックスです。夜間にしか再構築されないため、
     編集内容は翌日まで反映されません。選択肢は 2 つあります。
     書き込み時に再構築する方法（単純だが負荷は増える）と、
     短い TTL のキャッシュ無効化を使う方法（部品は増えるが負荷は少ない）です。
     書き込み量が少ないので、書き込み時の再構築のほうが素直な修正です。
     スコープを切りますか?

You: はい。

You: /opsx:propose rebuild-search-index-on-write
```

Explore はコードを書きません。それ以外の書き込みも、依頼された場合や、提案に同意を得た場合だけ行います。曖昧な不安を具体的な変更へ近づける、リスクのない会話です。そのため、後続の提案が鋭くなります。何を作るべきかすでに明確なら、Explore を省略して `/opsx:propose` に直接進んで構いません。詳しくは [まずは探索する](explore.md) を参照してください。

### 拡張/完全なワークフロー (カスタム選択)

明示的なスキャフォールドとビルドのコマンド (`/opsx:new`、`/opsx:continue`、`/opsx:ff`、`/opsx:verify`、`/opsx:bulk-archive`、`/opsx:onboard`) が必要な場合は、次のようにして有効にします。

```bash
openspec config profile
openspec update
```

## ワークフロー パターン (拡張モード)

### クイック機能

何を構築したいかがわかっていて、あとは実行するだけの場合:

```text
/opsx:new ──► /opsx:ff ──► /opsx:apply ──► /opsx:verify ──► /opsx:archive
```

**会話の例:**

```text
You: /opsx:new add-logout-button

AI:  openspec/changes/add-logout-button/ を作成しました
     作成可能: proposal

You: /opsx:ff

AI:  すべての計画アーティファクトを作成しています...
     ✓ proposal.md
     ✓ specs/
     ✓ design.md
     ✓ tasks.md
     実装に進めます。

You: /opsx:apply

AI:  タスクを進めています...
     ✓ ヘッダーにログアウトボタンを追加
     ✓ セッションのクリア処理を実装
     ✓ 確認ダイアログを追加
     すべてのタスクが完了しました。

You: /opsx:archive

AI:  ✓ 仕様をマージしました
     ✓ 変更をアーカイブしました
```

**最適な用途:** 小規模から中規模の機能、バグ修正、簡単な変更。

### 探索的

要件が不明瞭な場合、または最初に調査する必要がある場合:

```text
/opsx:explore ──► /opsx:new ──► /opsx:continue ──► ... ──► /opsx:apply
```

**会話の例:**

```text
You: /opsx:explore

AI:  何を調べたいですか？

You: ページ読み込み性能を改善したいのですが、
     ボトルネックがどこにあるか分かりません。

AI:  調査します...
     [バンドルサイズを分析し、遅いクエリを特定し、
     コンポーネントのレンダリングパターンを確認]

     主なボトルネックが 3 つ見つかりました:
     1. 最適化されていない大きな画像
     2. ProductList の同期的なデータ取得
     3. コンテキスト変更による再レンダリング

     どれから対応しますか？

You: データ取得の問題から対応しましょう。

You: /opsx:new optimize-product-list-fetching

AI:  変更を作成しました。作成可能: proposal

You: /opsx:continue

AI:  探索結果に基づいて proposal を作成しています...
     [調査で得た内容を反映して proposal を作成]

     作成可能: specs, design
     次にどちらを作成しますか？

You: /opsx:continue

AI:  specs を作成しています...
```

**こんな用途に最適:** パフォーマンスの最適化、デバッグ、アーキテクチャ上の決定、不明瞭な要件。

<a id="parallel-changes"></a>

### 並行した変更

複数の変更を同時に処理します。

```text
変更 A:  /opsx:new ──► /opsx:ff ──► /opsx:apply (進行中)
                                         │
                                 コンテキスト切り替え
                                         │
変更 B:  /opsx:new ──► /opsx:ff ──────► /opsx:apply
```

**会話の例:**

```text
You: add-dark-mode の作業中ですが、バグ修正を先にやる必要が出ました

You: /opsx:new fix-login-redirect

AI:  openspec/changes/fix-login-redirect/ を作成しました

You: /opsx:ff

AI:  ✓ 計画アーティファクトを作成しました

You: /opsx:apply

AI:  fix-login-redirect に取り組んでいます...
     [修正を実装]
     すべてのタスクが完了しました。

You: /opsx:archive

AI:  ✓ fix-login-redirect をアーカイブしました

You: ダークモードの作業に戻りましょう

You: /opsx:apply add-dark-mode

AI:  add-dark-mode を再開しています...
     タスク 2.3「Header を更新」から続けます...
```

**最適な用途:** 並行作業ストリーム、緊急の中断、チームのコラボレーション。

完了した変更が複数ある場合は、`/opsx:bulk-archive` を使用します。

```text
You: /opsx:bulk-archive

AI:  完了した変更が 3 件見つかりました:
     - add-dark-mode（すべてのタスクが完了）
     - fix-login-redirect（すべてのタスクが完了）
     - update-footer（すべてのタスクが完了）

     仕様の競合を確認しています...
     ⚠ add-dark-mode と update-footer はどちらも specs/ui/ に触れています

     解決のためにコードベースを確認しています...
     どちらの変更も実装済みです。時系列順に適用します。

     3 件すべてをアーカイブしますか？

You: はい

AI:  ✓ add-dark-mode をアーカイブしました
     ✓ fix-login-redirect をアーカイブしました
     ✓ update-footer をアーカイブしました
     仕様を順番にマージしました: add-dark-mode → update-footer
```

一括アーカイブは、複数の変更が同じ仕様に影響することを検出し、実際に実装されている内容を確認することで競合を解決します。

### 変更の完了

推奨される完了フロー:

```text
/opsx:apply ──► /opsx:verify ──► /opsx:archive
                    │                 │
                実装を検証        必要なら同期を
                                   確認する
```

#### 検証: 作業内容を確認してください

`/opsx:verify` は、次の 3 つの次元にわたってアーティファクトに対して実装を検証します。

```text
You: /opsx:verify

AI:  add-auth を検証しています...

     完全性
     ✓ tasks.md の 12 個のタスクはすべてチェック済み
     ✓ specs のすべての要件に対応するコードがある
     ⚠ シナリオ「非アクティブ状態でのセッションタイムアウト」はテストされていない

     正確さ
     ✓ 実装は仕様の意図と一致している
     ✓ シナリオに記載された境界条件にも対応している
     ✓ エラー状態は仕様の定義と一致している

     一貫性
     ✓ 設計判断がコード構造に反映されている
     ✓ 命名規則は design.md と一致している
     ⚠ design.md は「event-driven」に触れているが、実装はポーリングを使っている

     サマリー
     ─────────────────────────────
     重大な問題: 0
     警告: 2
     アーカイブ可能: はい（警告あり）

     推奨:
     1. セッションタイムアウトシナリオのテストを追加する
     2. 設計どおり event-driven にリファクタリングするか、design.md を更新する
```

**検証の内容:**

| 観点 | 検証内容 |
| --- | --- |
| 完全性 | すべてのタスクが完了し、すべての要件が実装され、シナリオがカバーされている |
| 正確さ | 実装が仕様の意図に沿っており、境界条件にも対応している |
| 一貫性 | 設計上の判断がコードに反映され、パターンが一貫している |

Verify はアーカイブをブロックしませんが、最初に対処すべき問題が表面化します。

#### アーカイブ: 変更を完了する

`/opsx:archive` は変更を完了し、アーカイブに移動します。

```text
You: /opsx:archive

AI:  add-auth をアーカイブしています...

     アーティファクト状態:
     ✓ proposal.md が存在
     ✓ specs/ が存在
     ✓ design.md が存在
     ✓ tasks.md が存在（12/12 タスク完了）

     仕様差分: まだメイン仕様へ同期されていません
     → 今すぐ同期しますか？

You: はい

AI:  ✓ 仕様を openspec/specs/auth/spec.md に同期しました
     ✓ openspec/changes/archive/2025-01-24-add-auth/ に移動しました

     変更をアーカイブしました。
```

仕様が同期されていない場合は、アーカイブ時に確認を求められます。未完了のタスクがあれば警告が表示されますが、アーカイブは続行できます。

## いつ何を使用するか

### `/opsx:ff` vs `/opsx:continue`

|状況 |使用 |
|-----------|-----|
|要件を明確にし、構築する準備ができています | `/opsx:ff` |
|探索中、各ステップを確認したい | `/opsx:continue` |
|仕様の前に提案を繰り返したい | `/opsx:continue` |
|時間のプレッシャー、迅速に行動する必要があります | `/opsx:ff` |
|複雑な変更、制御が必要 | `/opsx:continue` |

**選び方の目安:** 最初から変更範囲をすべて説明できる場合は `/opsx:ff`、作業を進めながら範囲を決めたい場合は `/opsx:continue` を使います。

<a id="when-to-update-vs-start-fresh"></a>

### 更新する時期と新たに開始する時期

よくある質問: 既存の変更をいつ更新しても問題ありませんか?いつ新しい変更を開始する必要がありますか?

**次の場合に既存の変更を更新します。**

- 同じ意図、洗練された実行
- 範囲が狭くなります (MVP が最初、残りは後で)
- 学習主導型の修正 (コードベースが期待したものと異なる)
- 実装上の発見に基づいた設計の微調整

**次の場合に新しい変更を開始します:**

- 意図が根本的に変更されました
- 範囲が完全に別の作業に拡張されました
- 元の変更はスタンドアロンで「完了」とマークできます
- パッチは明確にするというよりも混乱させるでしょう

```text
                     ┌─────────────────────────────────────┐
                     │     同じ作業か？                      │
                     └──────────────┬──────────────────────┘
                                    │
                 ┌──────────────────┼──────────────────┐
                 │                  │                  │
                 ▼                  ▼                  ▼
             同じ意図？         50% 超重なる？         元の変更は
             同じ問題？           同じ範囲？           これなしで
                 │                  │           「完了」にできる？
                 │                  │                  │
        ┌────────┴────────┐  ┌──────┴──────┐   ┌───────┴───────┐
        │                 │  │             │   │               │
       はい             いいえ はい       いいえ いいえ           はい
        │                 │  │             │   │               │
        ▼                 ▼  ▼             ▼   ▼               ▼
       更新              新規 更新          新規  更新           新規
```

**例: 「ダークモードを追加」**

- 「カスタム テーマもサポートする必要がある」 → 新たな変更 (範囲が拡大)
- 「システム環境設定の検出は予想よりも難しい」 → 更新 (同じ意図)
- 「最初にトグルを出荷し、後で設定を追加しましょう」 → 更新してからアーカイブし、次に新しい変更を追加します

## ベストプラクティス

### 変更に焦点を当て続ける

変更ごとに 1 つの論理作業単位。 「機能 X を追加し、Y をリファクタリングする」場合は、2 つの個別の変更を検討してください。

**重要な理由:**
- レビューと理解が容易になります
- 後からたどりやすいアーカイブ履歴
- 個別に発送可能
- 必要に応じてより簡単なロールバック

### 不明瞭な要件には `/opsx:explore` を使用してください

変更をコミットする前に、問題の領域を調査してください。

```text
You: /opsx:explore

AI:  何を調べたいですか？

You: API のレート制限はどう扱うべきですか？

AI:  現在の構成と選択肢を調べます...
     [コードベースを調査し、パターンを検討]

     取れそうなアプローチは 3 つあります:
     1. ミドルウェアベース（単純、エンドポイントごと）
     2. Redis ベース（スケールしやすく、状態を共有できる）
     3. ユーザーごとのトークンバケット（公平だが複雑）

     現在のスタックでは 1 か 2 が合いそうです。想定規模はどのくらいですか？
```

探索により、コードを書く前に思考が明確になります。

<a id="verify-check-your-work"></a>

### アーカイブする前に確認する

`/opsx:verify` を使用して、実装がアーティファクトと一致することを確認します。

```text
You: /opsx:verify

AI:  add-dark-mode を検証しています...

     ✓ tasks.md のすべてのタスクはチェック済み
     ✓ specs の要件に対応するコードがある
     ✓ 設計判断が実装に反映されている

     アーカイブできます。
```

変更を終了する前に不一致を検出します。

### 名前の変更は明らかです

良い名前は `openspec list` を便利にします。

```text
良い例:                         避ける例:
add-dark-mode                  feature-1
fix-login-redirect             update
optimize-product-query         changes
implement-2fa                  wip
```

## コマンドクイックリファレンス

各コマンドの詳細とオプションは [コマンド](commands.md) を参照してください。

| コマンド | 目的 | いつ使うか |
| --- | --- | --- |
| `/opsx:propose` |変更と計画成果物を作成する |高速なデフォルトパス（`core` プロファイル） |
| `/opsx:explore` |AI と一緒にアイデアを検討する |要件が曖昧、調査が必要、選択肢を比較したい |
| `/opsx:new` |変更のひな形を作成する |拡張モードでアーティファクトを明示的に制御したい |
| `/opsx:continue` |次のアーティファクトを作成する |拡張モードで 1 ステップずつ進めたい |
| `/opsx:ff` |すべての計画成果物を作成する |拡張モードでスコープが明確な場合 |
| `/opsx:apply` |タスクを実装する |コードを書き始める準備ができたとき |
| `/opsx:verify` |実装を検証する |拡張モードでアーカイブ前に確認したい |
| `/opsx:sync` |仕様差分をマージする |拡張モードで必要に応じて実行 |
| `/opsx:archive` |変更を完了する |すべての作業が完了したとき |
| `/opsx:bulk-archive` |複数の変更をアーカイブする |拡張モード、並列作業 |

## 次のステップ

- [適切な仕様の作成](writing-specs.md) - 検証しやすい要件とシナリオの書き方、変更範囲の決め方
- [変更のレビュー](reviewing-changes.md) - 実装前に下書き計画を短時間で確認する
- [チームでの OpenSpec](team-workflow.md) - 変更がブランチやプルリクエストにどう対応するか
- [コマンド](commands.md) - オプション付きのコマンドリファレンス
- [コンセプト](concepts.md) - 仕様、アーティファクト、スキーマの詳細
- [カスタマイズ](customization.md) - カスタムワークフローを作成する
