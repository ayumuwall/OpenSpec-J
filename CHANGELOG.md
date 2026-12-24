# @ayumuwall/openspec 変更履歴

OpenSpec-J（Fission-AI/OpenSpec の日本語フォーク）の公式変更履歴です。本プロジェクトで行った変更は **[OpenSpec-J]** タグで記載しています。

## 2.4.2

- **[OpenSpec-J]** `ff` スキルとコマンドの説明を見直し、実装に必要な計画ファイルをまとめて作成することと、その作成順を確認する手順を明記しました。
- **[OpenSpec-J]** OpenSpec v2.4.2 を取り込み、探索スキルの説明と、変更の作成手順やプロジェクトの初期設定に関する参照ファイルを日本語化しました。

### パッチ変更

- [#2454](https://github.com/Fission-AI/OpenSpec/pull/2454) [`328b4e8`](https://github.com/Fission-AI/OpenSpec/commit/328b4e85e589e988889e50b5f796b5a7359eec56) [@ChrisPaliqaw](https://github.com/ChrisPaliqaw) に感謝します。探索スキルの英語原文を約 3,300 語から約 1,400 語へと半分以下に短縮しました。考え方に関する助言の大半や対話例を省き、同じ注意事項を繰り返さないようにしました。

  変更を作成する手順と、OpenSpec をまだ設定していないプロジェクトでの対処方法を、エージェントが会話の中で必要になったときだけ読む参照ファイルに移しました。探索中は引き続きコードを書かず、計画ファイルを書き込む前にユーザーに確認します。ストア、カスタムスキーマ、変更作成時のライフサイクルアクションに関するルールは、内容を保ったまま簡潔にまとめました。

  アップグレード後に `openspec update` を実行して、インストール済みのスキルを更新してください。

## 2.4.1-1

- **[OpenSpec-J]** ドキュメントと初回ガイド用スキルの図で、日本語の文字幅に合わせて空白を調整し、罫線や矢印のずれを軽減しました。
- **[OpenSpec-J]** 日本語を含む翻訳対象の全ファイル（344件）を見直し、直訳調の言い回しや誤訳を修正しました。README、ガイド、CLI、スキル、スキーマなどで、設定方法や操作手順をより分かりやすくしました。

## 2.4.1

- **[OpenSpec-J]** 適用前に不足しているファイルの作成手順とグローバルスキル更新時の確認方法を明確にし、探索モードの説明を自然な日本語に修正
- **[OpenSpec-J]** OpenSpec v2.4.0 と v2.4.1 を取り込み、プリセット、専用ストアのチェックアウト、スキルの保存先と更新確認に関する CLI、スキル、ドキュメントを日本語化
- **[OpenSpec-J]** `openspec preset` のヘルプ見出しを日本語化し、プリセットの設定エラーからプロジェクト設定だけに該当する説明を除外

### パッチ変更

- [#2414](https://github.com/Fission-AI/OpenSpec/pull/2414) [`d9dd5d3`](https://github.com/Fission-AI/OpenSpec/commit/d9dd5d399f8876c758abdd1a28fa9564e87e05ce) [@TabishB](https://github.com/TabishB) に感謝します。 エージェントが `openspec/config.yaml` を編集するときに、全体に共通する制約、個々のアーティファクトに適用するルール、適用時やアーカイブ時の指示を書き分けるよう、OpenSpec スキルで案内します。

- [#2418](https://github.com/Fission-AI/OpenSpec/pull/2418) [`2f2ca62`](https://github.com/Fission-AI/OpenSpec/commit/2f2ca621dcf4dbfe90fe1009ec69d213df99d4a0) [@TabishB](https://github.com/TabishB) に感謝します。 `init` や `update` でグローバルスキルへの編集内容を破棄する前に、`--force` を指定していない場合は確認を求めます。ドライランではグローバルスキルに変更が生じる可能性を別枠で表示します。

- [#2413](https://github.com/Fission-AI/OpenSpec/pull/2413) [`f3909b9`](https://github.com/Fission-AI/OpenSpec/commit/f3909b98bcf33c2c67ea7eb8d99287119ed89c43) [@TabishB](https://github.com/TabishB) に感謝します。 `openspec init --scope project` で選んだ保存先をプロジェクト設定に記録し、`openspec update` で再び確認しないようにしました。既存のプロジェクトでは、ようこそ画面を省略してツール選択に進みます。

- [#2417](https://github.com/Fission-AI/OpenSpec/pull/2417) [`01ceb8f`](https://github.com/Fission-AI/OpenSpec/commit/01ceb8fe3a7455f9acd951c14f7b4e75f3b61ca4) [@TabishB](https://github.com/TabishB) に感謝します。 `openspec config path`、`config list`、`config get` の起動を高速化しました。

## 2.4.0

### マイナー変更

- [#2394](https://github.com/Fission-AI/OpenSpec/pull/2394) [`a065e50`](https://github.com/Fission-AI/OpenSpec/commit/a065e5089659a5f32262ba9d9e7ccddb823d5be6) [@ChrisPaliqaw](https://github.com/ChrisPaliqaw) に感謝します。 複数のプロジェクトで同じ OpenSpec 設定を使えるよう、プリセットを追加しました。プリセットにはスキーマのほか、コンテキスト、ルール、操作ごとの指示、ライフサイクルアクションを含められます。`openspec preset add` で Git リポジトリやローカルフォルダのプリセットをリンクし、`openspec preset update` で最新版に更新できます。`openspec preset extract` を使うと、プロジェクト固有の設定からプリセットを作成できます。旧バージョンは警告を出さずにリンクを無視するため、リンクする前にすべての環境で OpenSpec を更新してください。

- [#2392](https://github.com/Fission-AI/OpenSpec/pull/2392) [`e6dd0c8`](https://github.com/Fission-AI/OpenSpec/commit/e6dd0c847fca55c3569f7c95a814fc7933ea4c0d) [@TabishB](https://github.com/TabishB) に感謝します。 ワークツリーやクローンごとにストアのチェックアウトを分けられるようになりました。複数のエージェントが並行して作業しても、同じ計画ファイルに書き込まずに済みます。

  ストア設定に `checkout: dedicated` を指定します。更新後の OpenSpec スキルを使うエージェントは、必要に応じてチェックアウトを用意し、次回以降のセッションでも再利用します。

  手動で管理するには `openspec store bind` と `openspec store unbind` を使います。既定では引き続きチェックアウトを共有します。旧バージョンの CLI はこの新しい設定に対応していません。

  ストアのチェックアウト内でそのストアを `--store <id>` で指定すると、登録済みのチェックアウトに代わって現在のチェックアウトを使います。

- [#2373](https://github.com/Fission-AI/OpenSpec/pull/2373) [`4c2da48`](https://github.com/Fission-AI/OpenSpec/commit/4c2da48f1e439ebb8666a2c13c96f7252a3b1cfb) [@TabishB](https://github.com/TabishB) に感謝します。 `openspec update --dry-run --json` の出力に、対話式の更新でユーザーへの確認が必要かどうかを示す真偽値 `asks` を追加しました。スクリプトやアプリからは、確認が必要なプロジェクトだけターミナルを開き、残りはそのまま更新できます。`--force` を指定すると `asks` は常に `false` です。CLI 自体のアップグレード確認は判定に含みません。

### パッチ変更

- [#2365](https://github.com/Fission-AI/OpenSpec/pull/2365) [`21851d6`](https://github.com/Fission-AI/OpenSpec/commit/21851d6c767da89fce91c75ab036749720725feb) [@TabishB](https://github.com/TabishB) に感謝します。 プロジェクトが宣言したストアが見つからない場合や設定に誤りがある場合、`/openspec` が何も知らせずに OpenSpec の処理をスキップしていた問題を修正し、エラーと対処方法を表示するようにしました。

## 2.3.0

- **[OpenSpec-J]** OpenSpec v2.3.0 を取り込み、ライフサイクルアクションの CLI 表示、スキルの指示、ドキュメントを日本語化
- **[OpenSpec-J]** 不明な CLI オプションと修正候補を日本語で表示し、設定 YAML の構文エラーは原因と行・列を日本語で案内

### マイナー変更

- [#2333](https://github.com/Fission-AI/OpenSpec/pull/2333) [`5ef1c35`](https://github.com/Fission-AI/OpenSpec/commit/5ef1c351f2e66fff6a15a39d61b352746afd57b0) [@TabishB](https://github.com/TabishB) に感謝します。 変更を作成する各ワークフローで、作成の前後に独自のアクションを実行できます。新しい `change.create.completed` フックは、変更が作成された直後、計画用のアーティファクトを書き込む前に実行されます。既存の変更を続けるときは、作成時のフックをどちらも実行しません。

  オンボーディングの実装工程は Apply と同じ手順に従います。変更を1件だけアーカイブする操作を取り消すと、アーカイブ前のアクションを実行しません。アップグレード後は `openspec update` でインストール済みのスキルを更新してください。

- [#2305](https://github.com/Fission-AI/OpenSpec/pull/2305) [`dff0188`](https://github.com/Fission-AI/OpenSpec/commit/dff0188f8bfb526cd19390331fc3dfb10381fb88) [@TabishB](https://github.com/TabishB) に感謝します。 ライフサイクルアクションの基盤を追加しました。`openspec/config.yaml` の `lifecycle:` に名前付きの指示を定義し、`suggest` または `auto` モードで `change.create.before`、`change.apply.before`、`change.apply.completed`、`change.archive.before`、`change.archive.completed`、独自の `custom.*` フックへ割り当てられます。OpenSpec が該当するアクションを特定し、エージェントが指示を処理します。

  設定を確認するには `openspec lifecycle actions` を実行します。独自のスキルやオーケストレーターからは `openspec lifecycle actions --at <hook> --json` を使えます。`openspec instructions create|apply|archive --json` は該当するアクションを任意の `lifecycle` フィールドで返し、`openspec validate --all` は `lifecycle:` ブロックを検証します。`lifecycle:` がないプロジェクトの動作は従来どおりです。設定が無効でも、ほかのコマンドは実行できます。

- [#2306](https://github.com/Fission-AI/OpenSpec/pull/2306) [`cd541a0`](https://github.com/Fission-AI/OpenSpec/commit/cd541a0ca084522f178e95e18ba250b21fb3a7f7) [@TabishB](https://github.com/TabishB) に感謝します。 Apply のライフサイクルアクションに対応しました。Apply スキルと `/opsx:apply` はコード編集前に `change.apply.before` を一度処理し、実装が完了した時点で `change.apply.completed` を処理します。タスクを追跡する場合は `all_done` に達した時点、追跡しないスキーマでは実装を中断せずに終えた時点です。アクションは既存の `openspec instructions apply` の応答に含まれます。該当する設定がなければ CLI 呼び出しは増えません。Verify ではこれらのアクションを処理しません。`openspec update` でインストール済みのスキルを更新してください。

- [#2307](https://github.com/Fission-AI/OpenSpec/pull/2307) [`c56078d`](https://github.com/Fission-AI/OpenSpec/commit/c56078dc268933df5675017d4f9628b1aee609dd) [@TabishB](https://github.com/TabishB) に感謝します。 変更の作成とアーカイブの前後でライフサイクルアクションを処理できます。propose と new（スキルおよび `/opsx:propose`、`/opsx:new`）は変更の作成前に `change.create.before` を処理します。archive と bulk-archive は各変更について、仕様の同期や移動の前に `change.archive.before`、アーカイブ先への移動後に `change.archive.completed` を処理します。propose は `openspec instructions create` からプロジェクトのコンテキストを取得し、new もこのコマンドでプロジェクトを確認します。該当する設定がない場合の CLI 呼び出しは増えません。`openspec instructions create` は OpenSpec のルートが見つからない場合に、その旨を報告します。`openspec update` でインストール済みのスキルを更新してください。

### パッチ変更

- [#2326](https://github.com/Fission-AI/OpenSpec/pull/2326) [`2e45309`](https://github.com/Fission-AI/OpenSpec/commit/2e4530942fc7f252e38bd03ff28c7e0b830aeb3c) [@TabishB](https://github.com/TabishB) に感謝します。 update スキルがアーカイブのワークフローの代わりに `openspec archive` を案内する問題を修正しました。アーカイブスキルなら調整できる仕様変更でも、CLI が拒否する場合があります。

  `openspec archive` の決定的な仕様マージは保守段階に入りました。不具合は引き続き修正します。既存のワークフローはそのまま使えます。

  今後の方針は [#2033](https://github.com/Fission-AI/OpenSpec/issues/2033) を参照してください。

- [#2338](https://github.com/Fission-AI/OpenSpec/pull/2338) [`a7b03e9`](https://github.com/Fission-AI/OpenSpec/commit/a7b03e92479017589765907c5570360f68fa5031) [@TabishB](https://github.com/TabishB) に感謝します。 Windows のコマンドインジェクションに関する問題を修正するため、`cross-spawn` を 7.1.2 に更新しました。詳細は [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) を参照してください。

- [#2328](https://github.com/Fission-AI/OpenSpec/pull/2328) [`7b4b1d3`](https://github.com/Fission-AI/OpenSpec/commit/7b4b1d3b73d2c2c897b8245333b4954d3ed88192) [@TabishB](https://github.com/TabishB) に感謝します。 `/openspec` の処理に必要なスキルが未インストールの場合は、インストール方法を案内します。

  複数の工程を含む依頼は順に処理し、必要なスキルが見つからない最初の工程で止まります。完了済みの作業は保持します。

  オンボーディングは通常の変更と同じアーカイブ手順を使い、完了した作業を正確に要約します。

  `openspec update` で最新のスキルの指示を取得できます。CLI コマンドとプロファイルは従来どおりです。

- [#2332](https://github.com/Fission-AI/OpenSpec/pull/2332) [`0671026`](https://github.com/Fission-AI/OpenSpec/commit/0671026bfce6d03f511d7efbf375bd54692bf397) [@TabishB](https://github.com/TabishB) に感謝します。 ### 不具合修正

  - **プロジェクト内のスキルを使うプロジェクトで `openspec update` を実行しても、グローバルスキルは変更されません。** グローバルスキルを更新する場合は、そのプロジェクトの外で `openspec update` を実行してください。

## 2.2.0

- **[OpenSpec-J]** OpenSpec v2.2.0 を取り込み、`/openspec` ルーターと参照ファイル、変更された CLI の案内を日本語化
- **[OpenSpec-J]** 同梱スキルのロックファイルに日本語版の取得元を記録し、`npx skills add ayumuwall/OpenSpec-J` で導入したスキルを更新対象に追加
- **[OpenSpec-J]** Homebrew の `openspec-j` を識別し、日本語版の更新とアンインストールを案内
- **[OpenSpec-J]** 提案スキルが未導入の場合は追加手順を案内し、ルーターが提案を変更ディレクトリに保存する手順を明記
- **[OpenSpec-J]** `proposal.md` の表記を「提案」にそろえ、計画の確認から適用へ進む案内を読みやすく整理

### マイナー変更

- [#2287](https://github.com/Fission-AI/OpenSpec/pull/2287) [`8ad4406`](https://github.com/Fission-AI/OpenSpec/commit/8ad4406a7f47b7d66b66b3b52ed4eef1de7a2a7f) [@clay-good](https://github.com/clay-good) に感謝します！ - OpenSpec の共通窓口となるルータースキル `openspec` を追加しました。AI チャットで `/openspec`（Codex では `$openspec`）を開き、「add-auth はどこまで進んだ？」「スキーマを追加するには？」「add-auth を検証してからアーカイブして」などと依頼できます。質問にはその場で答え、操作は該当するスキルへ振り分けます。

  操作方法を知りたいとき、変更の進捗を確認したいとき、複数の手順をまとめて依頼したいときに使います。ルーターは OpenSpec のフォルダ、コマンド、ワークフローをエージェントに示し、最初にプロジェクトの状態を確認します。手順に必要なスキルが未導入なら CLI で実行します。使うスキルが分かっている場合は、引き続きタブ補完で直接呼び出せます。

  ルーターは `core` と `custom` の両プロファイルに含まれ、`openspec update` で追加されます。`openspec config profile` の選択項目には表示されません。

  スキルの補足資料は、`SKILL.md` と同じ階層にある `references/` に置けます。エージェントは最初に `SKILL.md` を読み、必要な資料だけを開きます。OpenSpec はスキルと一緒に参照ファイルをインストール、更新、削除します。ルーターは参照ファイルを使う最初のスキルです。

## 2.1.1

### パッチ変更

- [#2267](https://github.com/Fission-AI/OpenSpec/pull/2267) [`168a5ea`](https://github.com/Fission-AI/OpenSpec/commit/168a5eacc639f9625f6c151613bcb5c46cb2c236) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec archive` が本仕様を新規作成する際、`## Purpose` の後に空行を入れます。生成直後の仕様が Prettier と markdownlint（MD022）の検査に通ります。

- [#2277](https://github.com/Fission-AI/OpenSpec/pull/2277) [`e6539de`](https://github.com/Fission-AI/OpenSpec/commit/e6539de023915e36848b351ea737ca8e192e8538) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec-archive-change` は本仕様へ書き込む前にアーカイブ先のフォルダが存在するか確認します。

- [#2264](https://github.com/Fission-AI/OpenSpec/pull/2264) [`efdf531`](https://github.com/Fission-AI/OpenSpec/commit/efdf5319b58bcba3ea113528168793d2610ce5a4) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec version --check` と `openspec update` は、Homebrew や Nix で導入した環境では `npm install -g` による更新を提案しません。Homebrew は `homebrew` と表示し、日本語版では `brew upgrade ayumuwall/tap/openspec-j` を案内します。Nix は `nix` と表示します。

- [#2274](https://github.com/Fission-AI/OpenSpec/pull/2274) [`ad0579d`](https://github.com/Fission-AI/OpenSpec/commit/ad0579d3ff89459154220b68a834aed125d9c1f2) [@clay-good](https://github.com/clay-good) に感謝します！ - continue スキルは、計画が完了したら変更の適用を案内します。

- [#2273](https://github.com/Fission-AI/OpenSpec/pull/2273) [`e0fdff3`](https://github.com/Fission-AI/OpenSpec/commit/e0fdff34466f1adf93d90cdb0e4382bcf0b6fd3d) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec validate --strict` が先頭にフロントマターを含む仕様差分を受け付けるようになりました。アーカイブ時はフロントマターを変更ディレクトリに保持し、そのことをメッセージで明示します。

- [#2283](https://github.com/Fission-AI/OpenSpec/pull/2283) [`4ff226b`](https://github.com/Fission-AI/OpenSpec/commit/4ff226bbd11645b7c6ae48332f8c87ff94212aa1) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec init` と `openspec update` は、インストール済みの npm パッケージに同梱されたスキルを使います。CLI と同じバージョンのスキルを、オフラインで Git を使わずに導入できます。

- [#2266](https://github.com/Fission-AI/OpenSpec/pull/2266) [`a1213fc`](https://github.com/Fission-AI/OpenSpec/commit/a1213fcdc768948034a48d8837c9e0543d124e16) [@clay-good](https://github.com/clay-good) に感謝します！ - 機能を廃止するとき、要件やシナリオの折り返し行が `<args> are passed on` のように `<` で始まり、その後に本文が続く場合も処理できます。生の HTML やタグだけの行は引き続き要件外の内容として報告します。

- [#2269](https://github.com/Fission-AI/OpenSpec/pull/2269) [`a0993e9`](https://github.com/Fission-AI/OpenSpec/commit/a0993e9d56d503148f13b10ea0e8f4eec2f8ce68) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec update` は、`npx skills add` がプロジェクトに配置したスキルも検出して更新します。

- [#2265](https://github.com/Fission-AI/OpenSpec/pull/2265) [`499602e`](https://github.com/Fission-AI/OpenSpec/commit/499602e82cd2e389586a8b781f27deb8737d8537) [@clay-good](https://github.com/clay-good) に感謝します！ - `MODIFIED` の要件が本仕様の要件より長くなり、500 文字の上限を超えた場合に警告します。`openspec validate <change> --strict` でアーカイブ前に検出できます。

## 2.1.0

- **[OpenSpec-J]** グローバルスキルの導入・更新、CLI の案内、アップグレード手順を日本語化し、日本語版の公開スキルを取得するよう配布先を維持。
- **[OpenSpec-J]** 生成スキルと検証用の期待値を v2.1.0 に同期し、翻訳棚卸しの結果を記録。

### マイナー変更

- [#2241](https://github.com/Fission-AI/OpenSpec/pull/2241) [`ee9038a`](https://github.com/Fission-AI/OpenSpec/commit/ee9038a09e0e8275d6889479f75b692c9305a980) [@clay-good](https://github.com/clay-good) に感謝します！ - コーディングエージェント向けスキルのグローバルインストールに対応

  Vercel の `skills` インストーラーは、さまざまなコーディングツールへスキルを導入する手段として広まりつつあります。OpenSpec もこれを採用し、インストーラーの保守を減らしてスキル自体の改善に注力します。

  **スキルのグローバルインストール**により、複数のプロジェクトで同じ OpenSpec スキルを利用できます。`~/.agents/skills/` やエージェント固有のフォルダなど、対応エージェントごとの保存先は Vercel のインストーラーが管理します。

  ## アップグレード時の選択

  新しい CLI で、OpenSpec スキルを保持しているリポジトリから `openspec update` を実行すると、次の選択肢が表示されます。

  ```text
  このプロジェクトの OpenSpec スキルをどこに保存しますか？

  ❯ このプロジェクトに保持   スキルをこのリポジトリに保持します。
    グローバルに切り替え     このマシンの全プロジェクトで使えるようにスキルをインストールします。
  ```

  選択するまでは何も変更しません。CI やエージェントからの実行では質問せず、現在の保存先でスキルを更新します。

  ### このプロジェクトに保持

  Enter を押すと、スキルをリポジトリに保持します。

  1. 選択内容を記録する `openspec/config.yaml` をコミットします。他のメンバーには同じ質問を表示しません。

  GitHub 上の Copilot エージェントがリポジトリ内のスキルを読む場合は、この方法を選んでください。後から `openspec init --scope global` で切り替えられます。

  ### グローバルに切り替え

  多くのチームには、この方法を推奨します。スキルをマシンにグローバルインストールし、リポジトリ内のコピーを削除します。

  1. ファイルの削除をコミットします。
  2. 他のメンバーは pull 後に `openspec update` を実行し、マシンへのスキル導入を確認されたら**はい**を選びます。

  スクリプトでは手順 2 の代わりに `openspec init --tools <ids>` を実行します。旧版はプロジェクト内のスキルにしか対応していないため、リポジトリを切り替える前に全員の CLI をアップグレードしてください。

  ## スクリプトでリポジトリを設定する場合

  2.0 では、新しいリポジトリで `openspec init --tools claude` を実行すると、そのリポジトリにスキルを書き込んでいました。今後はグローバルにインストールします。プロジェクトのリポジトリに保持する場合は `--scope project` を付けてください。

  ```sh
  openspec init --scope project --tools claude
  ```

  既存のリポジトリは、誰かが上記の質問に答えるまで変わりません。

  ## 更新前の確認

  - **組み込みスキルを編集している場合：** 更新は組み込みスキルのフォルダを置き換えます。編集内容と、その中に追加したファイルを先に保存してください。`openspec update --dry-run` で変更予定を確認できます。
  - **Git：** スキルのインストールと更新には Git と GitHub へのアクセスが必要です。
  - **Node.js：** npm からの導入には Node.js 22.20.0 以降が必要です。単体実行版には不要です。
  - **`npx skills add` を実行済みの場合：** そのインストールを保持したまま `openspec update` を実行してください。

  [アップグレードガイド](https://openspec.dev/docs/upgrade-2-1)にも同じ手順をまとめています。

## 2.0.0

- **[OpenSpec-J]** OpenSpec v2.0.0 を取り込み、スキルへの一本化、共有フォルダへの移行、Node.js 22.12.0 以降への対応に関するドキュメント・CLI・生成テンプレートを日本語化
- **[OpenSpec-J]** 公開済み日本語版20リリースの生成内容を識別できるようにし、未編集ファイルの整理と編集済みファイルの保持を本家と同じ判定で実施
- **[OpenSpec-J]** 日本語版 v1.15.0 からの移行テストを追加し、日本語出力の期待値と生成テンプレートの比較用ハッシュを更新
- **[OpenSpec-J]** 日本語版の導入案内と出力例、設定エラーの例外、`ff` の一括作成の説明を修正し、CLI の対応終了メッセージを自然な日本語に調整
- **[OpenSpec-J]** 翻訳棚卸し: GitHub Copilot 未選択時にクラウド設定フラグを無視する案内を日本語化

### メジャー変更

- [#2223](https://github.com/Fission-AI/OpenSpec/pull/2223) [`d97d7e2`](https://github.com/Fission-AI/OpenSpec/commit/d97d7e2dfdf5919b0017da220158ede1be464660) [@clay-good](https://github.com/clay-good) に感謝します！ - OpenSpec 2.0 は、共有フォルダ1か所にスキルだけをインストールします。各プロジェクトで `openspec update` を実行して移行してください。編集した旧コマンドファイルや旧スキルのコピーは保持されます。`.agents/skills/` に OpenSpec がインストールしたスキル内の編集は、1.x と同様に上書きされるため、先に保存してください。[2.0 へのアップグレード](https://openspec.dev/docs/upgrade-to-2)を参照してください。

  - **スキルに一本化。** `/opsx:*` コマンドファイルは生成しなくなりました。各コマンドと同じ指示を持つスキルを利用できます。たとえば `/opsx:propose` は `openspec-propose` に置き換わり、`/openspec-propose`（Codex では `$openspec-propose`）で呼び出します。`openspec update` は旧版が生成したコマンドファイルを削除し、編集済みのものは保持して一覧に表示します。
  - **共有コピーを1つに統一。** ツールごとに複製せず、`.agents/skills/` にスキルを一度だけ書き込みます。Claude Code、Continue、ForgeCode、Kiro、CodeBuddy、EasyCode、iFlow、CodeArts、Lingma、GigaCode、Veai、Rovo Dev、Code Studio、Hermes Agent の各 `skills/` フォルダにはリンクを作成します（リンクを作れない場合は通常のコピー）。MiniMax Code は例外で、`~/.minimax/skills/` に配置します。旧ツール別コピーは削除し、編集済みのものは保持して報告します。
  - **`delivery` の廃止。** 古い設定やスクリプトとの互換性のため引き続き受け付けますが、動作には影響しません。
  - **Amazon Q Developer の対応終了。** スキルを読み込めないため対応を終了しました。`openspec update` は `.amazonq/` 内の OpenSpec が生成したファイルを削除します（編集済みのものは保持）。`--tools amazon-q` は Kiro を案内します。
  - **Windows。** コミット済みのリンクをチェックアウトするには、`git config --global core.symlinks true` を実行するか、`git clone -c core.symlinks=true <url>` でクローンし、リンクを作成できるよう開発者モードを有効にしてください。設定しない場合、リンクは小さなテキストファイルとしてチェックアウトされ、`openspec update` がスキルの通常のコピーに置き換えます。

### パッチ変更

- [#2229](https://github.com/Fission-AI/OpenSpec/pull/2229) [`5cd4f7f`](https://github.com/Fission-AI/OpenSpec/commit/5cd4f7f27050a9cf2ad0edeab87cc250caaa1852) [@clay-good](https://github.com/clay-good) に感謝します！ - Windows の cmd.exe から `openspec completion install` を実行しても、PowerShell のプロファイルを変更しなくなりました。cmd.exe と PowerShell を区別し、cmd.exe が非対応であることを案内します。cmd.exe では補完設定のヒントも表示しません。

- [#2228](https://github.com/Fission-AI/OpenSpec/pull/2228) [`a959be7`](https://github.com/Fission-AI/OpenSpec/commit/a959be77cf045ea3156dc5089c9e2f1d6ce9ce70) [@clay-good](https://github.com/clay-good) に感謝します！ - `tasks.md` で複数行に折り返したタスクを、1つのタスクとして読み取るようにしました。`openspec instructions apply` は最初の改行で切り捨てず、末尾の `\` で継続した行も含めて全文を返します。

## 1.17.0

### マイナー変更

- [#2213](https://github.com/Fission-AI/OpenSpec/pull/2213) [`9ca6b77`](https://github.com/Fission-AI/OpenSpec/commit/9ca6b77cd250dcf0e0a5038d3e4b99244ef18053) [@clay-good](https://github.com/clay-good) に感謝します！ - コマンドファイルは非推奨となり、OpenSpec 2.0 で廃止されます。スキルは引き続き同じ処理を行います。`openspec update` にこの案内と、先に移行するためのコマンド `openspec config set delivery skills && openspec update` を表示します。詳細は [#2022](https://github.com/Fission-AI/OpenSpec/issues/2022) を参照してください。

### パッチ変更

- [#2213](https://github.com/Fission-AI/OpenSpec/pull/2213) [`9ca6b77`](https://github.com/Fission-AI/OpenSpec/commit/9ca6b77cd250dcf0e0a5038d3e4b99244ef18053) [@clay-good](https://github.com/clay-good) に感謝します！ - スキルのみの構成へ切り替えた場合（`openspec config set delivery skills`）も、編集済みのコマンドファイルを削除しなくなりました。OpenSpec が生成した未編集のファイルだけを削除し、編集済みファイルは保持して一覧に表示します。

- [#2213](https://github.com/Fission-AI/OpenSpec/pull/2213) [`9ca6b77`](https://github.com/Fission-AI/OpenSpec/commit/9ca6b77cd250dcf0e0a5038d3e4b99244ef18053) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec update` を1回実行すれば、0.12 以降のどのリリースのプロジェクトも更新できるようになりました。`--force` なしで未編集の旧 OpenSpec ファイルを削除し、編集済みファイルは保持します。リンクされたフォルダを経由する場合も、プロジェクト外のファイルには触れません。

## 1.16.1

### パッチ変更

- [#2205](https://github.com/Fission-AI/OpenSpec/pull/2205) [`c887ab0`](https://github.com/Fission-AI/OpenSpec/commit/c887ab073e0fd27dbce28e51aff078efe238e457) [@clay-good](https://github.com/clay-good) に感謝します！ - `validate`、`show`、`list`、`view`、`archive` が、CommonMark 形式の末尾の `#` を持つ節見出し（`## Purpose ##`、`## Why ##`、`## What Changes ##`、`## Requirements ##`、`## ADDED Requirements ##`）を、末尾の `#` がない見出しと同じように読み取るようになりました。

- [#2206](https://github.com/Fission-AI/OpenSpec/pull/2206) [`a1ae536`](https://github.com/Fission-AI/OpenSpec/commit/a1ae53669d25e7ffc6946f623f18abb7fecd3bce) [@clay-good](https://github.com/clay-good) に感謝します！ - 単体実行版の `openspec version --check` は、GitHub にファイルが添付されたリリースだけを案内するようになりました。npm で公開されていてもインストーラーがまだ取得できない版は案内せず、`openspec install` が導入する版と揃えます。

- [#2207](https://github.com/Fission-AI/OpenSpec/pull/2207) [`83053dd`](https://github.com/Fission-AI/OpenSpec/commit/83053dd821f03fbc63374d793aa5dfa185ac5600) [@clay-good](https://github.com/clay-good) に感謝します！ - 仕様差分で `## DEPRECATED Requirements` などの未対応の `## ... Requirements` セクションに要件がある場合、`validate` が失敗し、`archive` も処理を拒否するようになりました。警告だけで検証を通過し、その要件が黙って失われることを防ぎます。

- [#2204](https://github.com/Fission-AI/OpenSpec/pull/2204) [`ef170fa`](https://github.com/Fission-AI/OpenSpec/commit/ef170faa2912fc642d59b9e82e7932d4aa9e71c3) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec version --check` は、テレメトリが無効な場合や CI でも新版を確認するようになりました。確認を省略するのは `OPENSPEC_NO_UPDATE_CHECK` を指定した場合だけです。`openspec update` のバックグラウンド確認は、引き続きテレメトリの無効化と CI の設定に従います。

## 1.16.0

### マイナー変更

- [#2159](https://github.com/Fission-AI/OpenSpec/pull/2159) [`33c6f93`](https://github.com/Fission-AI/OpenSpec/commit/33c6f93e3deeb6f26f0526f0f8577e30241db40f) [@clay-good](https://github.com/clay-good) に感謝します！ - **破壊的変更:** npm パッケージの要件を Node.js 22.12.0 以降へ引き上げました。Node 20 は2026年4月30日にサポートが終了しました。影響するのは Node 20 での npm インストールだけです。v1.15.0 から既定の導入方法となった単体実行版は Node.js を使わず、CLI のその他の動作も変わりません。Node.js を更新できない場合は、本家の単体実行版（`curl -fsSL https://raw.githubusercontent.com/Fission-AI/OpenSpec/main/scripts/binary/install.sh | sh`、Windows は `irm https://raw.githubusercontent.com/Fission-AI/OpenSpec/main/scripts/binary/install.ps1 | iex`）を利用できます。本家 Homebrew 版（`brew install openspec`）は引き続き Node.js を使いますが、依存関係として現行版の Node.js を導入・管理します。

- [#2079](https://github.com/Fission-AI/OpenSpec/pull/2079) [`dc37609`](https://github.com/Fission-AI/OpenSpec/commit/dc37609827c8c3aba49e49347745f47aaa65cb1b) [@artemasmith](https://github.com/artemasmith) に感謝します！ - `openspec validate` が、仕様差分と本仕様の `Scenario:` に WHEN/GIVEN または THEN のステップがない場合に警告するようになりました。通常の `validate` と `archive` の動作は変わりませんが、`--strict` では失敗します。

- [#2077](https://github.com/Fission-AI/OpenSpec/pull/2077) [`18a75a5`](https://github.com/Fission-AI/OpenSpec/commit/18a75a5d17c0711586dee1af171033dd632a4f78) [@micromagicman](https://github.com/micromagicman) に感謝します！ - ### 機能追加

  - コマンドが OpenSpec ルートを見つけられず、登録済みストアがある場合、`origin` リモートのリポジトリ名と ID が一致するストアをエラーで案内するようになりました。選択に使う `--store` フラグと `store:` 行も示します。組織が異なると同名のリポジトリがあり得るため、名前だけでストアを自動選択することはありません。

### パッチ変更

- [#2131](https://github.com/Fission-AI/OpenSpec/pull/2131) [`a6cd3bc`](https://github.com/Fission-AI/OpenSpec/commit/a6cd3bc926c6151b89d3e0fbdf3676f8fc416ecb) [@kevin9327](https://github.com/kevin9327) に感謝します！ - 行頭のバッククォート3つを使ったインラインコード（```` ```npm test``` ````）を、コードフェンスの開始として扱わなくなりました。この誤判定で、それ以降の要件がすべて読み取られなくなる問題を修正しました。

- [#2160](https://github.com/Fission-AI/OpenSpec/pull/2160) [`d68fc51`](https://github.com/Fission-AI/OpenSpec/commit/d68fc51262a95957e4280756b10c61843ecb900b) [@clay-good](https://github.com/clay-good) に感謝します！ - 本家版を openspec.dev から導入できるようになりました。`curl -fsSL https://openspec.dev/cli/install.sh | sh`（Windows は `irm https://openspec.dev/cli/install.ps1 | iex`）を使います。リリースファイルは `.tar.gz` アーカイブ（Windows は `.zip`）へ変更しました。

- [#2133](https://github.com/Fission-AI/OpenSpec/pull/2133) [`cb1adee`](https://github.com/Fission-AI/OpenSpec/commit/cb1adee51a472f872999afdafb68e0cc348b7935) [@kevin9327](https://github.com/kevin9327) に感謝します！ - `validate` が、空白のない `###Requirement:` 形式の本仕様要件についても、重複や配置の誤りを報告するようになりました。`archive` の読み取り方と揃えています。

- [#2127](https://github.com/Fission-AI/OpenSpec/pull/2127) [`ae7ad75`](https://github.com/Fission-AI/OpenSpec/commit/ae7ad75025b5b84f605e9616692ec97f9fb09f28) [@clay-good](https://github.com/clay-good) に感謝します！ - ### 不具合修正

  - `openspec/config.yaml` を読み取れない場合や YAML が不正な場合、`openspec validate` は終了コード1を返すようになりました。設定内のルールをすべて無視したまま成功することを防ぎます。ほかのコマンドは引き続き警告を表示して処理を続けます。

- [#2172](https://github.com/Fission-AI/OpenSpec/pull/2172) [`05cc75f`](https://github.com/Fission-AI/OpenSpec/commit/05cc75f265d9233814f83364e390e54d5c2c8a3d) [@clay-good](https://github.com/clay-good) に感謝します！ - ### 不具合修正

  - `ZDOTDIR` が絶対パスの場合、`openspec completion install zsh` は zsh が実際に読み込む `$ZDOTDIR/.zshrc` へ設定を書き込むようになりました。相対パスや `~` で始まる `ZDOTDIR` は無視します。従来は zsh が読まない `~/.zshrc` を作成するため、Home Manager の `xdg.enable` など XDG 形式の構成では補完が動作しませんでした。`completion uninstall zsh` も同じファイルを処理し、旧版が `~/.zshrc` に残したブロックも削除します。該当する場合は `openspec completion install zsh` を再実行してください。補完スクリプトが最新でも、正しいファイルへ設定ブロックを追加します。

## 1.15.0

- **[OpenSpec-J]** OpenSpec v1.15.0 までの変更を取り込み、CLI、更新計画、仕様差分の警告、ワークフロー、ドキュメントの追加・変更文言を日本語化
- **[OpenSpec-J]** 単体実行版のインストーラーと切り替え案内を日本語版の配布先・パッケージ名に対応させ、Homebrew の削除案内と Windows PowerShell 向けの文字コードを調整
- **[OpenSpec-J]** CLI の標準ヘルプを日本語化し、アーカイブの再同期案内、計画更新の説明文と応答言語の指示を修正

### マイナー変更

- [#2137](https://github.com/Fission-AI/OpenSpec/pull/2137) [`31c6d1c`](https://github.com/Fission-AI/OpenSpec/commit/31c6d1c43468754332d1ab16de6dff1e1e92419c) [@clay-good](https://github.com/clay-good) に感謝します！ - 本家版では Node.js 不要の単一ファイルでインストールできるようになりました。macOS・Linux は `curl -fsSL https://raw.githubusercontent.com/Fission-AI/OpenSpec/main/scripts/binary/install.sh | sh`、Windows は `irm https://raw.githubusercontent.com/Fission-AI/OpenSpec/main/scripts/binary/install.ps1 | iex` を使います。各リリースに macOS、Linux（glibc・musl）、Windows 向けの x64・arm64 バイナリと `SHA256SUMS` が含まれます。npm など従来のパッケージマネージャーも引き続き使えます。

- [#2109](https://github.com/Fission-AI/OpenSpec/pull/2109) [`c230424`](https://github.com/Fission-AI/OpenSpec/commit/c2304240c5b671d86eb6756743ab921fe20270e1) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec update --dry-run`（`--json` 併用可）を追加しました。書き込みを行わず、更新時に追加・変更・削除されるファイルを確認できます。

### パッチ変更

- [#2044](https://github.com/Fission-AI/OpenSpec/pull/2044) [`f988c52`](https://github.com/Fission-AI/OpenSpec/commit/f988c526edfe9748ced5d18512976974ac10e089) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec feedback` がバグ報告フォームの見出しに沿った Issue を作成し、未記入の再現手順も明示するようになりました。手動送信用リンクも、メッセージ・バージョン・環境を入力済みのバグ報告フォームを開きます。

- [#2116](https://github.com/Fission-AI/OpenSpec/pull/2116) [`15b3b50`](https://github.com/Fission-AI/OpenSpec/commit/15b3b50f15dc7210b2ae6189b5d76f74fd528b0f) [@surlymochan](https://github.com/surlymochan) に感謝します！ - `--json` 指定時の起動を高速化しました。`status`、`instructions`、`new change`、`templates`、`validate`、`schema` は、スピナーを表示しない JSON 出力時に `ora` を読み込みません。`openspec status --json` の読み込みモジュール数は186個から163個になり、出力形式は従来どおりです。

- [#2120](https://github.com/Fission-AI/OpenSpec/pull/2120) [`832e2cf`](https://github.com/Fission-AI/OpenSpec/commit/832e2cf836b8c8cdefa2f5e500145bd55323ea06) [@surlymochan](https://github.com/surlymochan) に感謝します！ - ### バグ修正

  - `openspec/config.yaml` で別のスキーマを選んだ場合、`openspec new change` の進捗表示も作成時と同じスキーマ名を表示します。従来のように `spec-driven` と表示することはありません。

- [#2114](https://github.com/Fission-AI/OpenSpec/pull/2114) [`6b15619`](https://github.com/Fission-AI/OpenSpec/commit/6b15619931472f4b6bf9c91cafd4c76bd72d72b5) [@surlymochan](https://github.com/surlymochan) に感謝します！ - ### バグ修正

  - `/opsx:verify` は REMOVED 要件の元の仕様を、要件名の完全一致で照合します。同期後に似た名前の ADDED 要件が置き換えとして存在しても、削除対象と取り違えて「実装が残っている」と報告しません。

## 1.14.3

### パッチ変更

- [#2101](https://github.com/Fission-AI/OpenSpec/pull/2101) [`87a69a2`](https://github.com/Fission-AI/OpenSpec/commit/87a69a2bf8eb3315a8c042d001520eb7766ab580) [@clay-good](https://github.com/clay-good) に感謝します！ - ### バグ修正

  - **プロジェクト内を参照する仕様ファイルのシンボリックリンクに対応**：`openspec/specs/<capability>/spec.md` がプロジェクト内へのリンクでも、`list --specs`、`show`、`validate`、`archive` はエラーにしません。シンボリックリンクを使う構成は正式サポートの対象外です。プロジェクト外を参照するリンクは引き続き拒否します。

- [#2103](https://github.com/Fission-AI/OpenSpec/pull/2103) [`e33245d`](https://github.com/Fission-AI/OpenSpec/commit/e33245d22ba6f994596a1747baf17130fe04515d) [@surlymochan](https://github.com/surlymochan) に感謝します！ - ### バグ修正

  - 未修正の `braces` パッケージをインストール時に取り込まなくなり、このパッケージ経由で GHSA-vfj7-8cjw-p6xm が監査に報告される問題を解消しました。深く入れ子になった、または1,024個を超えるパスに展開される `generates` の波括弧パターンは、明確なメッセージで拒否します。`openspec status` がスタックオーバーフローやメモリ不足で異常終了することを防ぎます。

- [#2104](https://github.com/Fission-AI/OpenSpec/pull/2104) [`276d015`](https://github.com/Fission-AI/OpenSpec/commit/276d015090965791d8be3d02daf6bfd71de884c3) [@CRYPTONIKAV](https://github.com/CRYPTONIKAV) に感謝します！ - propose、ff-change、continue-change ワークフローで、glob アーティファクトの出力パスを変更ディレクトリ内に制限しました。

- [#2108](https://github.com/Fission-AI/OpenSpec/pull/2108) [`5251f2e`](https://github.com/Fission-AI/OpenSpec/commit/5251f2ef5e9e83eac68dd6950091928c4324b127) [@clay-good](https://github.com/clay-good) に感謝します！ - 端末の幅が0の場合に `openspec validate --all` が停止しなくなる問題を修正しました。lefthook などから引き継いだ疑似端末や `script -qec` では、`columns === 0` となることがあります。ora の消去行数計算が `Infinity` になり、CPU を占有して大量のカーソル制御文字を出力し続けていました。描画できない場合はスピナーを使わず通常の出力に切り替えます。`--no-interactive` に加え、`OPEN_SPEC_INTERACTIVE=0` と `CI` の指定でもスピナーを無効にします。

- [#2110](https://github.com/Fission-AI/OpenSpec/pull/2110) [`c9a8ade`](https://github.com/Fission-AI/OpenSpec/commit/c9a8adef5021e9793ed9e104f65834fce0fb16cb) [@clay-good](https://github.com/clay-good) に感謝します！ - ビルド済みドキュメントサイトのプレビューを `serve` から専用の静的サーバーに切り替えました。`website/` の `pnpm start` は、外部依存のない `scripts/preview.mjs` を実行し、Next の静的エクスポートのルートを解決します（`out/_redirects` は適用しません）。公開サイトに含まれないにもかかわらず、推移的依存の脆弱性（brace-expansion 3件、fast-uri、compression）のため手動固定が必要だった `serve` の開発依存を削除しました。

## 1.14.2

### パッチ変更

- [#2052](https://github.com/Fission-AI/OpenSpec/pull/2052) [`90c95c2`](https://github.com/Fission-AI/OpenSpec/commit/90c95c2a235e0d4088006a879c19cd1febff2a9e) [@drakeo338](https://github.com/drakeo338) に感謝します！ - ### バグ修正

  - **プロジェクト内のシンボリックリンクを使ったアーカイブに対応**：`openspec/`、`openspec/changes`、`openspec/specs` がプロジェクト所有の別ディレクトリへのリンクでも、`openspec archive` はエラーにしません。シンボリックリンクを使う構成は正式サポートの対象外です。変更ディレクトリ外へ解決される `archive/` は引き続き拒否します。

- [#2061](https://github.com/Fission-AI/OpenSpec/pull/2061) [`7acf282`](https://github.com/Fission-AI/OpenSpec/commit/7acf282050c0b2a27bd18f30c48fbcc0986bfc45) [@clay-good](https://github.com/clay-good) に感謝します！ - ### バグ修正

  - **深く入れ子になった波括弧パターンを拒否**：アーティファクトの `generates` や `apply.tracks` で波括弧・丸括弧の入れ子が16段を超えると、glob 照合前に明確なエラーを返します。未修正の `braces` の脆弱性 GHSA-vfj7-8cjw-p6xm を通じたスタックオーバーフローを防ぎます。

- [#2086](https://github.com/Fission-AI/OpenSpec/pull/2086) [`9cb5ba8`](https://github.com/Fission-AI/OpenSpec/commit/9cb5ba8cec4bc47227dcac4974a74b4adf1819f6) [@clay-good](https://github.com/clay-good) に感謝します！ - ### バグ修正

  - **カスタムスキーマで既定スキーマのファイルを作成する案内を修正**：explore の記録先一覧と提案例に、既定の spec-driven スキーマ向けであることを明記しました。別のスキーマでは、気付きをそのスキーマが定義するアーティファクトへ記録し、提案時にも名前を示します。スキーマにない `design.md` などは作成しません。

- [#2064](https://github.com/Fission-AI/OpenSpec/pull/2064) [`76d49a1`](https://github.com/Fission-AI/OpenSpec/commit/76d49a1d8176ad2bdb3696e29c4ffe222402f2da) [@ryandemelo](https://github.com/ryandemelo) に感謝します！ - シェルの Tab 補完を高速化しました。毎回の Tab 入力で呼ばれる `openspec __complete` は、変更や仕様の補完時の読み込みモジュール数が344個から48個になりました。利用状況も記録しないため、テレメトリー通信を待たず、画面に表示されない場所で初回通知を消費しません。補完出力は従来どおりです。

- [#2083](https://github.com/Fission-AI/OpenSpec/pull/2083) [`3fea2a9`](https://github.com/Fission-AI/OpenSpec/commit/3fea2a96b2e04e01097f4617573734c47a57589b) [@clay-good](https://github.com/clay-good) に感謝します！ - update ワークフローの手順2とガードレールの両方に、glob アーティファクトで新しいファイルを作成できる例外を明記しました。従来は `existingOutputPaths` にあるファイルだけを編集する指示により、手順4で未作成部分を補うファイルの新規作成が拒否される場合がありました。

- [#2083](https://github.com/Fission-AI/OpenSpec/pull/2083) [`3fea2a9`](https://github.com/Fission-AI/OpenSpec/commit/3fea2a96b2e04e01097f4617573734c47a57589b) [@clay-good](https://github.com/clay-good) に感謝します！ - verify ワークフローは REMOVED 要件の元の仕様を本仕様から読み取り、その内容に基づいてコードを検索します。REMOVED 差分には名前と Reason・Migration しかなく、見出しだけの検索では、別の語彙で実装された機能を見落として削除済みと判定していました。本仕様やその履歴から元の仕様を復元できない場合（内容が見出しの言い換えだけの場合を含む）は、検索せず、その要件の Spec Coverage を未検証として報告します。

- [#2054](https://github.com/Fission-AI/OpenSpec/pull/2054) [`1bce87f`](https://github.com/Fission-AI/OpenSpec/commit/1bce87f858c2591b2cb58108597ae6f0a9bb5d7c) [@runsonmypc](https://github.com/runsonmypc) に感謝します！ - `openspec validate` と `openspec archive` は、本仕様へ統合されない差分仕様の文章を警告します。対象は Purpose と4種類の差分セクション以外の `## ` セクション、最初の `## ` より前の文章、ADDED・MODIFIED の最初の要件より前の文章です。従来は通知せずに破棄していました。他の警告と同様、`openspec validate --strict` は失敗します。アーカイブで統合する内容自体は変更していません。

- [#2063](https://github.com/Fission-AI/OpenSpec/pull/2063) [`e0a2f00`](https://github.com/Fission-AI/OpenSpec/commit/e0a2f00f95731af7cf22a30c2c4a8b7ff910b509) [@gkinter](https://github.com/gkinter) に感謝します！ - 変更の `.openspec.yaml` で小文字の `x-` から始まるキー（`x-goal: G-12`、`x-jiraKey` など）を拡張メタデータとして扱います。未知のキーとして報告しないため、これらを含む変更でも `openspec validate --strict` に成功します。`X-Tracker` や単独の `x-` を含む、その他の未知のキーは引き続き報告します。

## 1.14.1

- **[OpenSpec-J]** OpenSpec v1.14.0・v1.14.1 の変更を取り込み、ドキュメント、CLI、スキーマ、生成スキル・コマンドの追加・変更文言を日本語化
- **[OpenSpec-J]** AtomCode の引数判定を日本語の `**入力**` 見出しと半角・全角コロンに対応させ、引数を受け取るワークフローへ `$ARGUMENTS` を挿入

### パッチ変更

- [#2047](https://github.com/Fission-AI/OpenSpec/pull/2047) [`7358306`](https://github.com/Fission-AI/OpenSpec/commit/73583067dd6d5e774a2567741e37b2ccc3334395) [@clay-good](https://github.com/clay-good) に感謝します！ - ### バグ修正

  - **Apply のアーカイブ案内を修正**：すべての管理対象タスクにチェックが付いた場合、`openspec instructions apply` はタスクの完了を伝え、アーカイブ前に変更をレビューまたは検証するよう案内します。アーカイブ後にしか行えない作業は、任意の `## Workflow follow-up` 節に通常の箇条書きで記載するようになり、タスク完了を妨げません。
  - **アーカイブ後の後処理エラーを正確に表示**：変更のアーカイブ後、機能の廃止に伴う後処理に失敗した場合、変更はアーカイブ済みで後処理が未完了であると表示します。すべてのバックアップを保持したという誤った案内を修正しました。`--json` は汎用の `archive_error` に代わり、新しいコード `archive_retirement_cleanup_failed` を返します。

- [#2025](https://github.com/Fission-AI/OpenSpec/pull/2025) [`bfa670e`](https://github.com/Fission-AI/OpenSpec/commit/bfa670eda91c6cd998d42248ceab2b565db932ff) [@TabishB](https://github.com/TabishB) に感謝します！ - CLI の起動を高速化しました。各コマンドの実装は実行時に読み込みます。`openspec --version` と `--help` が読み込むモジュールは485個から24個に減り、`config list`、`store list`、`doctor` なども必要なものだけを読み込みます。Windows など Node のモジュール読み込みが遅い環境で特に効果があります。出力、ヘルプ、シェル補完、終了コード、テレメトリーは変更していません。

- [#2020](https://github.com/Fission-AI/OpenSpec/pull/2020) [`760584b`](https://github.com/Fission-AI/OpenSpec/commit/760584ba9a6e2aa5906edf082ecd465a53cf6618) [@clay-good](https://github.com/clay-good) に感謝します！ - 500文字を超える要件の説明を、情報提示から警告へ変更しました。`openspec validate --strict` が失敗するため、CI で上限を適用できます。変更提案の ADDED 要件も検査し、`openspec validate <change> --strict` でアーカイブ前に長すぎる新規要件を検出できます。通常の検証とアーカイブは、この指摘だけなら引き続き成功します。specs の指示には、シナリオを失わずに既存の長い要件を分割する方法も記載しました。

- [#2037](https://github.com/Fission-AI/OpenSpec/pull/2037) [`852a073`](https://github.com/Fission-AI/OpenSpec/commit/852a0738832645f0549aa035f836ae09bea71ee2) [@vyhuholl](https://github.com/vyhuholl) に感謝します！ - specs の指示を変更し、各機能の仕様は作成開始を伝えたうえで、下書きができ次第ファイルに保存するようにしました。すべての仕様を計画し終えるまで無言で待つ状態をなくし、中断時も保存済みのファイルが残ります。仕様ファイルが1つでも存在すると `specs` は `done` になるため、`/opsx:continue` は提案に記載された機能のうち仕様ファイルがないものを確認し、作成してから次へ進みます。

- [#2028](https://github.com/Fission-AI/OpenSpec/pull/2028) [`43d23cc`](https://github.com/Fission-AI/OpenSpec/commit/43d23ccb96495d1a2ac910ae74b44020f4f5c188) [@drakeo338](https://github.com/drakeo338) に感謝します！ - verify ワークフローは、固定のアーティファクト ID `specs` と `design` に代わり、出力パス（`specs/` と `design.md`）で仕様と設計のアーティファクトを見つけます。別の ID を使うカスタムスキーマでも動作します。

- [#2031](https://github.com/Fission-AI/OpenSpec/pull/2031) [`2500d6d`](https://github.com/Fission-AI/OpenSpec/commit/2500d6da971336167548b53731a35b2127df35ac) [@TabishB](https://github.com/TabishB) に感謝します！ - `openspec view` でアーカイブ済み変更を表示・集計しないようにしました。アーカイブが多いプロジェクトでも現在の作業が画面に収まります。アーカイブ済み変更は引き続き `openspec list --archived` で確認できます。

## 1.14.0

### マイナー変更

- [#883](https://github.com/Fission-AI/OpenSpec/pull/883) [`c879d13`](https://github.com/Fission-AI/OpenSpec/commit/c879d13d5f5d045c532a08523316d2d74f2db99a) [@Code-Studio-Team](https://github.com/Code-Studio-Team) に感謝します！ - Code Studio を `init` と `update` の対象に追加しました。`.codestudio/` 配下にプロジェクトのスキルと `.prompt.md` コマンドを生成します。

- [#1672](https://github.com/Fission-AI/OpenSpec/pull/1672) [`297092c`](https://github.com/Fission-AI/OpenSpec/commit/297092cb25d9831a408d2ce9bfd55daec1431b74) [@DarkskyX15](https://github.com/DarkskyX15) に感謝します！ - **DeepSeek Harness**：`openspec init --tools dsh`（コマンドライン ID は `dsh`）で、OpenSpec のワークフロースキルを `.dsh/skills/` にインストールできます。スキルのみを提供し、コマンドアダプターやコマンドファイルは生成しません。dsh は生成された `SKILL.md` を優先順位が最も高いプロジェクトのスキル配置先から検出し、スキルカタログ、`skill` ツール、`/openspec-*` の呼び出しで利用できるようにします。

- [#1961](https://github.com/Fission-AI/OpenSpec/pull/1961) [`3c3e6e3`](https://github.com/Fission-AI/OpenSpec/commit/3c3e6e3d423625ffe554ff050c09bb530f17dc5e) [@fresh-fx59](https://github.com/fresh-fx59) に感謝します！ - `--tools` の対象に GigaCode を追加しました。スキルは `.gigacode/skills/openspec-*/SKILL.md`、Markdown コマンドは `.gigacode/commands/opsx-<id>.md` に生成します。

- [#1211](https://github.com/Fission-AI/OpenSpec/pull/1211) [`3de7c72`](https://github.com/Fission-AI/OpenSpec/commit/3de7c72c267c40ff89809d2ae08b7bf6ac6faf8c) [@hu-qi](https://github.com/hu-qi) に感謝します！ - `openspec init --tools atomcode` で AtomCode を利用できます。プロジェクトのスキルは `.atomcode/skills/`、`/opsx-<id>` コマンドは `.atomcode/commands/` に生成します。呼び出し時の入力を読むワークフローには `args: optional` と `$ARGUMENTS`、入力を読まないものには `args: none` を設定するため、スラッシュメニューから直接実行できます。選択したワークフロープロファイルとインストール形式に従います。

- [#1082](https://github.com/Fission-AI/OpenSpec/pull/1082) [`a7f08b8`](https://github.com/Fission-AI/OpenSpec/commit/a7f08b8a462db5eeddae4e0b03f427987e3806a2) [@Storm-Chaser](https://github.com/Storm-Chaser) に感謝します！ - ### 新機能

  - **GSD 対応**：`openspec init --tools gsd` で OpenSpec のワークフローをプロジェクトのスキルとしてインストールできます。

- [#420](https://github.com/Fission-AI/OpenSpec/pull/420) [`070de01`](https://github.com/Fission-AI/OpenSpec/commit/070de01dfac4ea343747fbd37b9bb9e77acdf7d0) [@jeanduplessis](https://github.com/jeanduplessis) に感謝します！ - ### 新機能

  - **Amp 対応**：init で `amp` を選ぶと、`.agents/skills/` に OpenSpec のワークフローをプロジェクトのスキルとしてインストールできます。

- [#2001](https://github.com/Fission-AI/OpenSpec/pull/2001) [`56528ea`](https://github.com/Fission-AI/OpenSpec/commit/56528ea454a926159d05eb7c9ec1b687d7544b56) [@clay-good](https://github.com/clay-good) に感謝します！ - ### 新機能

  - **バージョン情報**：`openspec version` でインストール済みバージョンとインストール方法を確認できます。`--check` と `--json` を追加すると、ツールが読み取れる構造化された更新情報を取得できます。

- [#1352](https://github.com/Fission-AI/OpenSpec/pull/1352) [`d1642cb`](https://github.com/Fission-AI/OpenSpec/commit/d1642cb58cb4ce2cda0a140cf2322aded53f4e46) [@redknox](https://github.com/redknox) に感謝します！ - init と update に EasyCode 対応を追加しました。プロジェクト内のスキルと、`/opsx:<id>` で呼び出す TOML コマンドを生成します。

- [#399](https://github.com/Fission-AI/OpenSpec/pull/399) [`ded99e2`](https://github.com/Fission-AI/OpenSpec/commit/ded99e27de71c32647ae7fc2f51112219420b5d5) [@ZEDce](https://github.com/ZEDce) に感謝します！ - `openspec list --archived` と `--all` を追加し、アーカイブ済み変更の一覧表示、JSON 出力、並べ替えに対応しました。`openspec view` のダッシュボードではアーカイブ済み変更を別枠で表示します。

- [#848](https://github.com/Fission-AI/OpenSpec/pull/848) [`5a360c2`](https://github.com/Fission-AI/OpenSpec/commit/5a360c2088ad3094a092c34993eab97b43c25124) [@Columpio](https://github.com/Columpio) に感謝します！ - ### 新機能

  - **Veai 対応**：init で `veai` を選ぶと、`.veai/skills/` に OpenSpec のワークフローをプロジェクトのスキルとしてインストールできます。

- [#1439](https://github.com/Fission-AI/OpenSpec/pull/1439) [`f197804`](https://github.com/Fission-AI/OpenSpec/commit/f197804a38057eee2272952b74d89884a9d3b7a4) [@jmuchovej](https://github.com/jmuchovej) に感謝します！ - `overlays.default` を通して OpenSpec を再利用可能な Nix overlay として提供します。

- [#1349](https://github.com/Fission-AI/OpenSpec/pull/1349) [`e232080`](https://github.com/Fission-AI/OpenSpec/commit/e232080d0943bd535388bdc2304b3301f1496226) [@0x6d6e647a](https://github.com/0x6d6e647a) に感謝します！ - Grok Build をスキルのみのツールとして追加しました。`openspec init --tools grok` で `.grok/skills` にインストールし、`/openspec-propose` などのスキル名で呼び出せます。既存の Grok 環境は `openspec update` で更新できます。

- [#1738](https://github.com/Fission-AI/OpenSpec/pull/1738) [`781c7f9`](https://github.com/Fission-AI/OpenSpec/commit/781c7f9447b4eeb6fdc69fa745ff46f6168f3edf) [@clay-good](https://github.com/clay-good) に感謝します！ - プロジェクト内のスキルによる Warp 対応を追加しました。init で `warp` を選ぶと `.warp/skills` に OpenSpec のワークフローをインストールできます。`/openspec-*` で呼び出し、`openspec update` で更新します。どのインストール形式でもスキルを利用できます。

- [#807](https://github.com/Fission-AI/OpenSpec/pull/807) [`c21d897`](https://github.com/Fission-AI/OpenSpec/commit/c21d897261b5daf0c61c49ccd0862288d4664db4) [@Million-mo](https://github.com/Million-mo) に感謝します！ - ### 新機能

  - **ダッシュボードのワークフロー状態**：`openspec view` で各作業中の変更のスキーマと、各アーティファクトが完了・作成可能・依存待ち・スキップのどの状態にあるかを表示します。ワークフローを読み込めない場合もタスクの進捗は表示します。原案を提供した [#807](https://github.com/Fission-AI/OpenSpec/issues/807) の @Million-mo に感謝します。

### パッチ変更

- [#1977](https://github.com/Fission-AI/OpenSpec/pull/1977) [`7728194`](https://github.com/Fission-AI/OpenSpec/commit/772819417a2aa8a90cd50743139f402261628d21) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec-archive-change` スキルで、未インストールの `openspec-sync-specs` スキルを実行するよう案内する問題を修正しました。`/opsx:archive` コマンドと同様に、自身で仕様差分を本仕様へ統合します（[#1975](https://github.com/Fission-AI/OpenSpec/issues/1975)）。

- [#1722](https://github.com/Fission-AI/OpenSpec/pull/1722) [`817cdb6`](https://github.com/Fission-AI/OpenSpec/commit/817cdb64be744d4ee65d1a9922b23edc0c4699b8) [@caseyg](https://github.com/caseyg) に感謝します！ - ### バグ修正

  - ツールの選択画面と成功メッセージで IBM Bob を正式な製品名で表示します。既存の `bob` の選択、設定、スキル、スラッシュコマンドのパスはそのまま動作します。

- [#1999](https://github.com/Fission-AI/OpenSpec/pull/1999) [`bda8556`](https://github.com/Fission-AI/OpenSpec/commit/bda85565ef974d07c1c202c0ac4b2613241dd184) [@clay-good](https://github.com/clay-good) に感謝します！ - 旧形式の `project.md` から `config.yaml` へ、AI を使って移行する手順を案内します。

- [#1997](https://github.com/Fission-AI/OpenSpec/pull/1997) [`e70dcc7`](https://github.com/Fission-AI/OpenSpec/commit/e70dcc7c82a3b100145795d32ea9930dca7b4073) [@clay-good](https://github.com/clay-good) に感謝します！ - 変更提案の作成者に、長く使え、振る舞いを表す機能名を付けるよう案内します。

- [#2018](https://github.com/Fission-AI/OpenSpec/pull/2018) [`81c2f9f`](https://github.com/Fission-AI/OpenSpec/commit/81c2f9fce30d103bd22377042af1d428453b0bbc) [@clay-good](https://github.com/clay-good) に感謝します！ - ### バグ修正

  - **Apply が正しいタスクを更新**：`openspec instructions apply --json` の各タスクに `sourcePath` と `line` を追加しました。apply ワークフローは完了にする前にその位置のチェックボックスを確認し、更新後に進捗を再確認します。タスクが複数ファイルに分かれていても正しい項目を更新できます。
  - **仕様同期の失敗時にアーカイブを停止**：`/opsx:archive` 内の仕様同期で、機能の廃止を完了できないなどの停止条件が報告された場合、変更を元の場所に残して停止します。本仕様が未更新のままアーカイブすることを防ぎます。一括アーカイブも同様です。
  - **`openspec view` の進捗バーを整列**：作業中の変更名が48文字以内なら、進捗バーの位置が揃うようにしました。

- [#1969](https://github.com/Fission-AI/OpenSpec/pull/1969) [`9557b43`](https://github.com/Fission-AI/OpenSpec/commit/9557b43aaff05af8bd9862c4755f7ac7b7f43cf1) [@flcrom](https://github.com/flcrom) に感謝します！ - ### バグ修正

  - ストアのみを使うリポジトリでも、リポジトリルートで `openspec init` を実行してツール連携をインストールできます。外部ストアの設定は変更せず、ローカルの計画ディレクトリも作成しません。

- [#2004](https://github.com/Fission-AI/OpenSpec/pull/2004) [`d4e1c77`](https://github.com/Fission-AI/OpenSpec/commit/d4e1c77ebae0bd96a7c649fa35edef997989450a) [@clay-good](https://github.com/clay-good) に感謝します！ - 旧形式のクリーンアップ対象として表示したファイルは、ファイル全体を削除すると警告し、独自の内容を先にバックアップするよう案内します。`openspec/AGENTS.md` は存在するだけで検出対象になります。

- [#1995](https://github.com/Fission-AI/OpenSpec/pull/1995) [`baad449`](https://github.com/Fission-AI/OpenSpec/commit/baad4494b48f1497ec2f73a457210c5567176942) [@clay-good](https://github.com/clay-good) に感謝します！ - `config.yaml` の context にプロジェクトのドキュメントやコードベースの事実を書かないよう、エージェントに案内します。

- [#1978](https://github.com/Fission-AI/OpenSpec/pull/1978) [`1872982`](https://github.com/Fission-AI/OpenSpec/commit/187298289dc5a7a63df87425151981586cbe5d7e) [@clay-good](https://github.com/clay-good) に感謝します！ - specs の指示に、`openspec validate` が情報として指摘する要件の長さの目安（500文字）と、既存要件を分割せずに新規要件を目安内に収める方法を記載しました。検証時の長すぎる要件へのメッセージにも、分割方法を追加しました。

- [#1972](https://github.com/Fission-AI/OpenSpec/pull/1972) [`d28fb49`](https://github.com/Fission-AI/OpenSpec/commit/d28fb49c1ca901fe19fa443a56ede37ff8b8c61a) [@ryandemelo](https://github.com/ryandemelo) に感謝します！ - `show --json` に各要件とシナリオの `name` を追加しました。archive が使う見出し名と一致するため、JSON を読むツールは Markdown を再解析せずに要件を参照できます（[#1971](https://github.com/Fission-AI/OpenSpec/issues/1971)）。

- [#2014](https://github.com/Fission-AI/OpenSpec/pull/2014) [`cf2859a`](https://github.com/Fission-AI/OpenSpec/commit/cf2859a52089dd6dd37f9b3388db90c2ca3f06e7) [@clay-good](https://github.com/clay-good) に感謝します！ - ストア内の変更に対する `status --json` を修正しました。`actionContext.allowedEditRoots` は、現在のパス上でストアを宣言するプロジェクトもストアと併せて含むようになり、apply がストア内だけを編集できる状態で停止する問題を解消します。現在のパス上にそのストアを宣言するプロジェクトがない場合、制約はストアを編集先に指定せず、編集対象のリポジトリを利用者に確認するよう案内します。

- [#1984](https://github.com/Fission-AI/OpenSpec/pull/1984) [`42671df`](https://github.com/Fission-AI/OpenSpec/commit/42671df890fab730058fee108a2090e7c1e491b9) [@Yi-111-a](https://github.com/Yi-111-a) に感謝します！ - `rules:` のリストが文字列配列でない場合、不正な項目のインデックスを表示します。

  引用符なしの `": "` を含むルールは、一見正しい YAML でもマッピングとして解析されます。従来はアーティファクト名だけを stderr の警告に表示し、ルール全体を破棄していました。警告にインデックス、解析された YAML の構造、引用符による修正方法を追加し、リストを手作業で切り分けずに問題の項目を見つけられるようにしました。

- [#1925](https://github.com/Fission-AI/OpenSpec/pull/1925) [`88692b3`](https://github.com/Fission-AI/OpenSpec/commit/88692b3bb42262d30172819936847ed10f42a98f) [@kevin9327](https://github.com/kevin9327) に感謝します！ - ### バグ修正

  - **変更メタデータ**：`.openspec.yaml` に `skip_design` など認識できないキーがある場合、警告します。従来は何も表示せずキーを除外し、`status` が設計アーティファクトを要求し続ける一方で `validate --strict` は終了コード0を返していました。`status`、`validate`、`archive` は無視したキーを表示し、`validate --strict` は失敗します。

- [#2016](https://github.com/Fission-AI/OpenSpec/pull/2016) [`cd4f9e4`](https://github.com/Fission-AI/OpenSpec/commit/cd4f9e4a5f99e7b48f2c452ef0fa3769db4dde4a) [@huiq777](https://github.com/huiq777) に感謝します！ - `openspec completion uninstall zsh` が `.zshrc` を `completion install zsh` の実行前と完全に同じ状態に戻すよう修正しました。従来は先頭の空行をすべて削除しており、OpenSpec のブロックを下へ移動していても先頭の空行が失われていました。bash のインストーラーと同様に、ブロックがファイルの先頭にある場合だけ、インストール時に追加した区切りの空行を削除します。

## 1.13.2

- **[OpenSpec-J]** OpenSpec v1.13.1・v1.13.2 の変更を取り込み、ドキュメント、CLI、スキーマ、生成スキル・コマンドの追加・変更文言を日本語化
- **[OpenSpec-J]** 日本語化した診断とワークフローの判定を整合させ、承認・書き込み指示の回帰テストを日本語にも対応

### パッチ変更

- [#1940](https://github.com/Fission-AI/OpenSpec/pull/1940) [`0b5ce44`](https://github.com/Fission-AI/OpenSpec/commit/0b5ce44b55e0d793a312290ba5a41170a78e47c6) [@clay-good](https://github.com/clay-good) に感謝します！ - 生成スキルとコマンドで、fast-forward の確認方針とオンボーディングのタスク承認を統一しました。fast-forward は重要なコンテキストが不明な場合だけ質問します。オンボーディングはタスク分割を保存する前に承認を求め、実装を始めるかどうかは別に確認します。

- [#1926](https://github.com/Fission-AI/OpenSpec/pull/1926) [`f2812f6`](https://github.com/Fission-AI/OpenSpec/commit/f2812f6d185f47cb577055f2fe243f12000d6cd2) [@kevin9327](https://github.com/kevin9327) に感謝します！ - ### バグ修正

  - **Archive**：Windows の `EPERM` により子要素のある変更ディレクトリを改名できない場合、同じ理由で失敗する退避用の改名を必須とせず、元の場所からコピーします。`EPERM` / `EXDEV` 以外の退避失敗では元のディレクトリを変更しません。

    コピー元は書き込みが続く可能性のある変更ディレクトリなので、削除するのはコピーして一致を確認した項目だけです。コピー中に追加されたファイルは残し、復旧用にコピー先も保持します。

    削除前には各項目を原子的に改名して確保し、コピーと再比較します。先に更新されたファイルは差異を検出して元に戻し、確保後に元のパスへ作られたファイルは削除しません。更新内容を保持し、移動が未完了であることを報告します。

    新規仕様のロールバックでは、その処理が作成した機能ディレクトリだけを削除します。既存の空ディレクトリと権限は保持します。

- [#1795](https://github.com/Fission-AI/OpenSpec/pull/1795) [`fb1b876`](https://github.com/Fission-AI/OpenSpec/commit/fb1b87613b7cdbe8d74e8147833904f46f0468c6) [@runsonmypc](https://github.com/runsonmypc) に感謝します！ - アーカイブのワークフローは `openspec list --json` が返すスキーマに基づくタスク進捗を使うようになりました。独自のタスクファイルや glob でも未完了タスクを警告します。

- [#1885](https://github.com/Fission-AI/OpenSpec/pull/1885) [`fd56e12`](https://github.com/Fission-AI/OpenSpec/commit/fd56e12c9e7fdbbfdc2dcd0a5ef3fab04840909d) [@philo-x](https://github.com/philo-x) に感謝します！ - アーティファクト出力の解決でブレース展開と extglob に対応しました。リテラルの出力ファイル名を保持し、ブレース展開後のパスも変更ディレクトリ内に制限します。

- [#1964](https://github.com/Fission-AI/OpenSpec/pull/1964) [`7ac58dc`](https://github.com/Fission-AI/OpenSpec/commit/7ac58dc7905a4eeaaad7eff2b2b64cf971fd6ec7) [@clay-good](https://github.com/clay-good) に感謝します！ - Continue 用コマンドの冒頭に、有効な OpenSpec ワークフローの指示を直接実行するよう明記しました。ローカルモデルがワークフロー名をツール名と誤認して呼び出す問題を修正します（[#1944](https://github.com/Fission-AI/OpenSpec/issues/1944)）。

- [#1964](https://github.com/Fission-AI/OpenSpec/pull/1964) [`7ac58dc`](https://github.com/Fission-AI/OpenSpec/commit/7ac58dc7905a4eeaaad7eff2b2b64cf971fd6ec7) [@clay-good](https://github.com/clay-good) に感謝します！ - Kilo Code 用コマンドを `.kilocode/workflows/` ではなく、Kilo Code が読み取る `.kilo/command/` に生成します（[#1938](https://github.com/Fission-AI/OpenSpec/issues/1938)）。`openspec init` と旧形式のクリーンアップは、既知のファイル名で OpenSpec の旧生成物を識別して削除します。編集済みのコピーも対象ですが、別名のファイルは保持します。

- [#1958](https://github.com/Fission-AI/OpenSpec/pull/1958) [`1d35e90`](https://github.com/Fission-AI/OpenSpec/commit/1d35e908804dbb3c4a1851516759c5de190aa4d5) [@clay-good](https://github.com/clay-good) に感謝します！ - 書き換え時に既存の改行コードを保持し、Windows でファイル全体が差分になる問題を修正しました。`openspec archive` は CRLF の仕様を CRLF のまま保存します。新規仕様は引き続き LF で作成します。

  マーカー管理ファイルも同様です。CRLF の `.bashrc` / `.zshrc` に補完を追加・更新しても改行コードが混在せず、bash の `$'\r': command not found` を防ぎます。

  `removeMarkerBlock` による旧生成物の削除でも改行コードを保持します。どちらの書き込みも最も多い改行コードを採用するため、LF のファイルに CRLF が1か所混ざっていても、全体を CRLF に変えません。

  `scripts/pack-version-check.mjs` は `cross-spawn` で npm を起動します。`execFile` では `npm.cmd` を解決できない Windows でも公開前チェックを実行できます。

- [#1912](https://github.com/Fission-AI/OpenSpec/pull/1912) [`8826c0c`](https://github.com/Fission-AI/OpenSpec/commit/8826c0c4a17d3511947b7c5e0934257f153f0ed2) [@Tyagiquamar](https://github.com/Tyagiquamar) に感謝します！ - Purpose がスペイン語の「Todo el…」やポルトガル語の「Todo o…」で始まるとき、`validate --strict` が `PURPOSE_IS_PLACEHOLDER` を誤報する問題を修正しました（[#1897](https://github.com/Fission-AI/OpenSpec/issues/1897)）。

  - 大文字の `TBD` / `TODO` は、後続に関係なくプレースホルダーです。`TODO write this later` も報告します。
  - それ以外の大文字・小文字表記は、直後が Purpose の末尾、改行、または `todo -` / `tbd.` のような区切り記号の場合だけマーカーとみなします。

- [#1744](https://github.com/Fission-AI/OpenSpec/pull/1744) [`5b55263`](https://github.com/Fission-AI/OpenSpec/commit/5b5526377506c2f0179674a869c1ac64ca9ab72d) [@javigomez](https://github.com/javigomez) に感謝します！ - Codex の CLI、IDE、デスクトップアプリそれぞれの設定案内を明確にしました。

- [#1809](https://github.com/Fission-AI/OpenSpec/pull/1809) [`a5ceea3`](https://github.com/Fission-AI/OpenSpec/commit/a5ceea32cf110b6d8bbfea0bf1c65fe55abb133b) [@ryandemelo](https://github.com/ryandemelo) に感謝します！ - シナリオ欠落の保護機能が働いたとき、`MODIFIED` が追加するシナリオも表示します（[#1809](https://github.com/Fission-AI/OpenSpec/pull/1809)）。`openspec validate` と `openspec archive` は、欠落名に加えて両側の件数と新規シナリオ名（最大3件）を示し、改名と切り詰めを区別しやすくします。検出条件と終了コードは変わりません。

- [#1731](https://github.com/Fission-AI/OpenSpec/pull/1731) [`d6bdef6`](https://github.com/Fission-AI/OpenSpec/commit/d6bdef6577a077614382ef47b64100852182d6a6) [@runsonmypc](https://github.com/runsonmypc) に感謝します！ - `openspec list --json` に含まれないスキーマ名をワークフローが表示しないようにしました。update と continue は選択肢に `spec-driven` を補わず、bulk archive と explore は実際に返される変更フィールドだけを案内します。

- [#1955](https://github.com/Fission-AI/OpenSpec/pull/1955) [`ed5d386`](https://github.com/Fission-AI/OpenSpec/commit/ed5d386a559c0215af1182d479d7f99b309fdcd2) [@clay-good](https://github.com/clay-good) に感謝します！ - 各タスクグループで、その変更に必要なテストとドキュメント更新まで完了するよう指示を改めました。末尾の別グループへの先送りを防ぎます。オンボーディングも同じ方針とし、公開スキーマリファレンスの古い指示を更新しました。

- [#1939](https://github.com/Fission-AI/OpenSpec/pull/1939) [`a64303f`](https://github.com/Fission-AI/OpenSpec/commit/a64303fe1e24f08dbf44f78032fadbeac3a6f7fa) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec update --force` が旧形式だけの Codex インストールを置き換えられない場合、非ゼロの終了コードを返します。

- [#1733](https://github.com/Fission-AI/OpenSpec/pull/1733) [`72fbe4c`](https://github.com/Fission-AI/OpenSpec/commit/72fbe4c904707396151921a20b506d081a9dc024) [@runsonmypc](https://github.com/runsonmypc) に感謝します！ - 完了済みの glob アーティファクトに不足ファイルがある場合、`/opsx:update` で作成できるようにしました。glob は1件でも一致すれば完了となり、`/opsx:continue` は `ready` だけを処理するため、従来の continue への案内では作成できませんでした。

- [#1962](https://github.com/Fission-AI/OpenSpec/pull/1962) [`3364146`](https://github.com/Fission-AI/OpenSpec/commit/336414665f3f987ae424177ab1b6891a4304baeb) [@ryandemelo](https://github.com/ryandemelo) に感謝します！ - `/opsx:verify` が正しく削除された要件を未実装と報告する問題を修正しました。ADDED / MODIFIED は実装を確認し、REMOVED は振る舞いが消えていれば合格、残っていれば指摘します。RENAMED の旧名を未実装とは報告しません。

- [#1732](https://github.com/Fission-AI/OpenSpec/pull/1732) [`072de6b`](https://github.com/Fission-AI/OpenSpec/commit/072de6bc39b1c47b9aacf4d484be16345ca4f38e) [@runsonmypc](https://github.com/runsonmypc) に感謝します！ - `/opsx:verify` が未実施の検査を合格と報告しないようにしました。タスク進捗は apply 指示のスキーマ対応 `tasks` / `progress` を使い、仕様・設計がないため実施できない検査を個別に示します。apply 指示は追跡対象のアーティファクト ID にかかわらず、設定されたパスや glob に一致する全タスクファイルを集計します。任意または意図的に省略したアーティファクトを必須にはしません。未実施の検査があれば、最終判定でアーカイブ準備完了とは述べません。

- [#1769](https://github.com/Fission-AI/OpenSpec/pull/1769) [`d3d7707`](https://github.com/Fission-AI/OpenSpec/commit/d3d770736fc01bb246b4f12a7cef7e3572ec1fb6) [@kikeprzn](https://github.com/kikeprzn) に感謝します！ - Windows で `openspec archive` が `.openspec-archive.lock` を残す問題を修正しました。パスの stat が `dev: 0n`、開いたハンドルが実際のボリューム ID を返す場合、ロック所有権の照合が失敗していました。デバイス ID が得られない場合は比較対象から外しますが、削除前には引き続き inode とロック内容の一致を必須にします。

## 1.13.1

### パッチ変更

- [#1864](https://github.com/Fission-AI/OpenSpec/pull/1864) [`767d63c`](https://github.com/Fission-AI/OpenSpec/commit/767d63c926ab1996170f2d101acac0bac6da0287) [@dwin-gharibi](https://github.com/dwin-gharibi) に感謝します！ - 既存要件と大文字・小文字や空白だけが異なる名前の ADDED や RENAMED 先を拒否します。従来は `Late Fees` に対する `late fees` の追加などで、矛盾する要件が重複して残っていました。既存の REMOVED と同じ形式で該当要件を示します。完全一致の重複エラー、自身の名前の大小文字だけを変える改名、先行する削除・改名で空いた名前への追加は従来どおりです。

- [#1872](https://github.com/Fission-AI/OpenSpec/pull/1872) [`72bf760`](https://github.com/Fission-AI/OpenSpec/commit/72bf7600a5f7bdf74d6387e163577086fb4c68e0) [@dwin-gharibi](https://github.com/dwin-gharibi) に感謝します！ - `openspec completion uninstall bash` が `.bashrc` をインストール前と同じ内容へ戻すようにしました。先頭の OpenSpec ブロックと一緒に追加した区切りの空行だけを取り除き、末尾改行、末尾の空行、CRLF を保持します。従来は末尾改行を消していたため、nvm、conda、rustup などが `>>` で追記すると最後の行と結合していました。ユーザーが別の位置へ移したブロックも削除できます。zsh、fish、PowerShell のインストーラーは変更しません。

- [#1829](https://github.com/Fission-AI/OpenSpec/pull/1829) [`e67ac47`](https://github.com/Fission-AI/OpenSpec/commit/e67ac47f3a164cf6d87ddcd9f50272b88f39ee0c) [@choi138](https://github.com/choi138) に感謝します！ - 一括アーカイブで、既存のアーカイブ先の内側へ変更を移動する問題を修正しました。本仕様への書き込み前に全移動先を確認し、既存の移動先や選択変更間で重複する移動先は失敗として扱い、同期も移動もしません。他の変更は処理を続け、各移動の直前にも再確認します。

- [#1878](https://github.com/Fission-AI/OpenSpec/pull/1878) [`2ef6fbd`](https://github.com/Fission-AI/OpenSpec/commit/2ef6fbde3da95f6e471bcb504d13711308091be0) [@dwin-gharibi](https://github.com/dwin-gharibi) に感謝します！ - `openspec config edit` で `code --wait`、`subl -w`、`emacsclient -t` など引数付きの `EDITOR` / `VISUAL` を使えるようにしました。引用符付きの空白入りパスを考慮して実行ファイルと引数に分け、設定パスを独立した引数として追加します。シェルは介さず、メタ文字をそのまま渡します。Windows の `.cmd` に対応し、値全体が既存ファイルの絶対パスなら空白があっても従来どおりそのまま実行します。起動失敗、非ゼロ終了、シグナル終了はエディター名を含む1行のエラーと終了コード1で報告し、実行ファイルがなければインストールを案内します。`EDITOR` 優先と編集後の検証は維持します。

- [#1773](https://github.com/Fission-AI/OpenSpec/pull/1773) [`11a9691`](https://github.com/Fission-AI/OpenSpec/commit/11a9691524bad84a575854bf6dc5124f630479ba) [@clay-good](https://github.com/clay-good) に感謝します！ - タスク解析で未知のチェックボックスを無視しないようにしました。空の `[]` や `[~]` などは未完了として数え、括弧内の空白を除いて `x` / `X` だけなら完了とします。進捗、apply の一覧、archive の確認、validate の番号検査を統一し、archive / bulk-archive / verify と spec-driven のタスク指示も同じ規則にしました。`- [Some doc](./doc.md)` や `- [A](https://example.com)` などの Markdown リンクは数えません。

- [#1701](https://github.com/Fission-AI/OpenSpec/pull/1701) [`92fb72d`](https://github.com/Fission-AI/OpenSpec/commit/92fb72d1dcd5fa6e43802c5b2f74b5e78416e545) [@clay-good](https://github.com/clay-good) に感謝します！ - エージェントの archive / sync ワークフローは、本仕様がなければ ADDED 要件から作成します。MODIFIED / RENAMED の要件を推測したり、REMOVED だけの差分から空の仕様を作ったりせず、同期を止めます。ユーザーが明示的に同期なしのアーカイブを選ぶことは引き続き可能です。`retire_capabilities: true` の REMOVED のみの差分で本仕様がすでにない場合は、同期済みとみなします。[#1222](https://github.com/Fission-AI/OpenSpec/issues/1222) と [#1264](https://github.com/Fission-AI/OpenSpec/issues/1264) を修正。

- [#1804](https://github.com/Fission-AI/OpenSpec/pull/1804) [`a5bf5c6`](https://github.com/Fission-AI/OpenSpec/commit/a5bf5c68447f03e4f99206e49e00b5d9111301a4) [@dwin-gharibi](https://github.com/dwin-gharibi) に感謝します！ - 仕様差分セクションの外にある `### Requirement:` を警告します。`## Notes`、誤記した `## Add Requirements`、最初の第2レベル見出しより前などにある要件について、validate と archive がセクション名と行番号を示します。これらの要件は引き続き適用されず、`--strict` 以外では警告だけで無効にはしません。コードフェンス内の例は対象外です。[#1803](https://github.com/Fission-AI/OpenSpec/issues/1803) を修正。

- [#1832](https://github.com/Fission-AI/OpenSpec/pull/1832) [`4c369e0`](https://github.com/Fission-AI/OpenSpec/commit/4c369e022b1d397842d2b85675e34da6287f5801) [@clay-good](https://github.com/clay-good) に感謝します！ - explore の記録手順と書き込み承認の矛盾を解消しました。「変更として記録して」などの明示的な依頼は、その変更と依頼で指定したアーティファクトの作成への承認とみなします。エージェントから記録を提案する場合や依頼の範囲を超える場合は、従来どおり先に確認します。設計上の質問や確認への回答を、書き込みへの同意とはみなしません。スキル・コマンドの両方で統一し、[#1715](https://github.com/Fission-AI/OpenSpec/issues/1715) の保護を維持します。[#1828](https://github.com/Fission-AI/OpenSpec/issues/1828) を修正。

- [#1788](https://github.com/Fission-AI/OpenSpec/pull/1788) [`62106f4`](https://github.com/Fission-AI/OpenSpec/commit/62106f40e3b7b7364529a2f928717e23e37282eb) [@clay-good](https://github.com/clay-good) に感謝します！ - explore の引き継ぎ先を明記しました。実装を断る案内、提案へ進む結び、終了時の要約、実装しない制約で `/opsx:propose` を示します。記録後は残りの計画に `/opsx:propose`、実装に `/opsx:apply` を案内し、記録への承認が実装への承認ではないことを明記します。

  正規の `/opsx:<id>` 参照を各ツールの呼び出し形式へ変換します。対象ワークフローがない独自プロファイルでは、explore 自身の記録手順と `openspec instructions apply` を案内します。[#869](https://github.com/Fission-AI/OpenSpec/issues/869) を修正。

- [#1787](https://github.com/Fission-AI/OpenSpec/pull/1787) [`9827762`](https://github.com/Fission-AI/OpenSpec/commit/9827762d2d18d8076acf90be79d64894255099ea) [@clay-good](https://github.com/clay-good) に感謝します！ - ### バグ修正

  - 全生成ワークフローは最初の書き込み前に `openspec list --json` の `root` を確認し、`"root": null` を未初期化と判定します。エージェントが自ら選んだスキルなら OpenSpec を使わず通常の依頼として処理します。ユーザーが名前で指定したワークフローやスラッシュコマンドなら停止し、初期化、ストア指定、OpenSpec を使わない処理のいずれかを確認します。解決できない `store:` 設定は未初期化と混同せず、そのエラーを表示します。暗黙の `openspec new change` によるルート作成を防ぎます。スキルの説明に OpenSpec を明記し、関係ないリポジトリでの選択を抑制します。CLI の `openspec new change` がルートを作成した場合は人間向け出力で知らせます。`--json` は変更しません。

- [#1902](https://github.com/Fission-AI/OpenSpec/pull/1902) [`eb03b9e`](https://github.com/Fission-AI/OpenSpec/commit/eb03b9e93320cf74a0df9043577d8023116cb1aa) [@clay-good](https://github.com/clay-good) に感謝します！ - 未確認のクローン済みリポジトリに対する CLI の安全性を強化しました（[#1835](https://github.com/Fission-AI/OpenSpec/pull/1835)）。

  - `config.yaml` の値がプロジェクトコンテキストのブロックを閉じて指示を挿入することを防ぎます。
  - 細工された差分やスキルによる正規表現の過剰なバックトラッキングを防ぎます。
  - 更新確認で `.npmrc` から平文 HTTP や攻撃者のレジストリを指定できないようにし、不正なレジストリでは確認を無効にします。
  - `openspec update` が手動編集された生成 `SKILL.md` を検出・復元します。
  - `DO_NOT_TRACK=true` など一般的な停止指定に対応し、初回通知前にはテレメトリーを送信しません。
  - 補完インストールでパスを安全に引用し、Git の調査に時間・出力量の上限を設け、依存関係の既知の脆弱性を解消します。

- [#1874](https://github.com/Fission-AI/OpenSpec/pull/1874) [`388d344`](https://github.com/Fission-AI/OpenSpec/commit/388d34473a40529320b2b7b9c5bb6723d18322b0) [@dwin-gharibi](https://github.com/dwin-gharibi) に感謝します！ - 旧形式のクリーンアップでユーザー独自ファイルを削除しないようにしました。Claude Code、CodeBuddy、Qoder、Lingma、Crush、Gemini CLI の `<tool>/commands/openspec/` は、OpenSpec マーカー付きの `proposal` / `apply` / `archive` ファイルだけを削除します。ユーザーが作った同名ファイルは残し、シンボリックリンクのフォルダはたどりません。空になったフォルダだけを削除し、残した項目を列挙します。OpenSpec 生成物がないフォルダは旧形式と報告しません。生成物だけのフォルダと空フォルダは従来どおり削除します。

- [#1866](https://github.com/Fission-AI/OpenSpec/pull/1866) [`8146be5`](https://github.com/Fission-AI/OpenSpec/commit/8146be5546918cdffce860f1e327d929c5a49bd3) [@dwin-gharibi](https://github.com/dwin-gharibi) に感謝します！ - `openspec list` が変更日時を調べる際、途中で削除されたファイル、リンク切れ、シンボリックリンクのループを無視するようにしました。Emacs の `.#tasks.md` など1件の解決不能な項目で一覧全体が失敗する問題を防ぎます。有効なリンクの日時取得と、権限エラーなど他の失敗の扱いは維持します。

- [#1849](https://github.com/Fission-AI/OpenSpec/pull/1849) [`09a999b`](https://github.com/Fission-AI/OpenSpec/commit/09a999bbb258c2ad6d7cdc33436c698c15d4eebe) [@clay-good](https://github.com/clay-good) に感謝します！ - 名前空間フォルダ内に入れ子になった変更を診断します。変更は `changes/` 直下に置く必要があり、`changes/mobile/refresh-token/` の `mobile` を変更として扱わないようにしました。list、show、status、validate は入れ子の場所と平坦な配置例を示し、`list --json` は `warnings` を返し、archive は拒否します。検出範囲は `changes/` の下3階層までです。[#1846](https://github.com/Fission-AI/OpenSpec/issues/1846) を修正。

- [#1902](https://github.com/Fission-AI/OpenSpec/pull/1902) [`eb03b9e`](https://github.com/Fission-AI/OpenSpec/commit/eb03b9e93320cf74a0df9043577d8023116cb1aa) [@clay-good](https://github.com/clay-good) に感謝します！ - Nix flake パッケージに bash、zsh、fish の補完を標準の `share/` 配下へ同梱しました。ホームディレクトリに `openspec completion install` を実行せず利用できます（[#1785](https://github.com/Fission-AI/OpenSpec/pull/1785)）。

- [#1775](https://github.com/Fission-AI/OpenSpec/pull/1775) [`626269e`](https://github.com/Fission-AI/OpenSpec/commit/626269ed732250492d8bd220a83df23dd756ee5d) [@clay-good](https://github.com/clay-good) に感謝します！ - 生成スキルとコマンドは、有効なプロファイルに含まれるワークフローだけを引き継ぎ先として示します。生成時に導入対象を確認し、存在しなければ `openspec status`、`openspec instructions`、`openspec archive` などの具体的な CLI 手順へ置き換えます。オンボーディングのコマンド表も導入済みワークフローから生成します。

  同じ問題（[#1734](https://github.com/Fission-AI/OpenSpec/issues/1734)）を扱う [#1735](https://github.com/Fission-AI/OpenSpec/issues/1735) も統合しました。実行時に選ばれる CLI の指示は `openspec-continue-change` を指定せず、status で次の `ready` を選び、instructions で規則を読み、選択済みの `--store` を保つ復旧手順を示します。

- [#1870](https://github.com/Fission-AI/OpenSpec/pull/1870) [`e01ed07`](https://github.com/Fission-AI/OpenSpec/commit/e01ed070f18e15529f82563d4c5af35d8124bad3) [@dwin-gharibi](https://github.com/dwin-gharibi) に感謝します！ - `specs/<capability-path>/spec.md` 以外に書かれた仕様差分を検証エラーにします。`specs/user-auth.md` や同じ機能の別ファイルなど、差分セクションを含む Markdown について、ファイル名と移すべき `spec.md` を示します。archive は検証で拒否し、apply 指示は `warnings` に列挙します。`--no-validate`、仕様ファイルのない変更、差分セクションのないメモは従来どおりです。

- [#1806](https://github.com/Fission-AI/OpenSpec/pull/1806) [`6e62b1d`](https://github.com/Fission-AI/OpenSpec/commit/6e62b1d522cfadb4b9836b63d5afa127bc950743) [@dwin-gharibi](https://github.com/dwin-gharibi) に感謝します！ - `## RENAMED Requirements` の対応しない `FROM:` / `TO:` を行番号付きの ERROR として報告します。順序違い、連続する `FROM:`、末尾の `FROM:` を捨てたり誤って組み合わせたりせず、archive は修正まで拒否します。正しい連続ペアの動作は変わりません。[#1805](https://github.com/Fission-AI/OpenSpec/issues/1805) を修正。

- [#1860](https://github.com/Fission-AI/OpenSpec/pull/1860) [`4b5c07a`](https://github.com/Fission-AI/OpenSpec/commit/4b5c07a0c2e5a4a1dcb3ed9f3a040f826eb7d457) [@dwin-gharibi](https://github.com/dwin-gharibi) に感謝します！ - `### Requirement: Late Fees ###` のような CommonMark の閉じ記号を要件名から除きます。削除・変更・改名・重複判定で末尾の `#` を名前の一部として扱う問題を修正します。直前が空白またはタブの場合だけ除去するため、`C#` は保持します。

- [#1868](https://github.com/Fission-AI/OpenSpec/pull/1868) [`7090e16`](https://github.com/Fission-AI/OpenSpec/commit/7090e16d74dfe588dad72bc4fda9bf124e71b0af) [@dwin-gharibi](https://github.com/dwin-gharibi) に感謝します！ - `apply.requires` に未定義のアーティファクト ID があるスキーマを拒否します。`desgin` のような誤記で apply の前提条件が無効になる問題を防ぎ、不正な ID と有効な ID を示します。また `apply.tracks` がどの `generates` とも文字列として完全一致しなければ、schema validate が警告します。`tasks/main.md` と `tasks/*.md` のような組み合わせも対象ですが、追跡パス自体は引き続き読み取るため、手書きファイルを追跡するスキーマは利用できます。

- [#1856](https://github.com/Fission-AI/OpenSpec/pull/1856) [`46ff91f`](https://github.com/Fission-AI/OpenSpec/commit/46ff91f2d626ef2c3f9f55ff345aa23cd44a6e95) [@dwin-gharibi](https://github.com/dwin-gharibi) に感謝します！ - `openspec show --json --deltas-only` が archive と同じ差分を返すようにしました。`ChangeParser` は `parseDeltaSpec` から全操作を取得し、箇条書きの REMOVED、繰り返しセクション、`*` / `+` の RENAMED も扱います。差分セクションがある場合は提案の What Changes から操作を補いません。要件本文・シナリオの読み取りは維持し、差分ファイルや差分セクションがない旧形式では従来のフォールバックを保ちます。

- [#1786](https://github.com/Fission-AI/OpenSpec/pull/1786) [`8b99c07`](https://github.com/Fission-AI/OpenSpec/commit/8b99c07bd0d455f72e746d3950f03e52a025d655) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec status` のテキスト出力に、変更を次へ進めるコマンドを追加しました。計画中は次の ready アーティファクトの `openspec instructions`、計画完了後は `openspec instructions apply` を末尾に表示します。ストアの場合は `--store <id>` を付けます。JSON の `nextSteps` と同じ情報源から生成します。

- [#1882](https://github.com/Fission-AI/OpenSpec/pull/1882) [`208b5b5`](https://github.com/Fission-AI/OpenSpec/commit/208b5b55106fbeda2ed9f099671b8ce85a01cbaa) [@dwin-gharibi](https://github.com/dwin-gharibi) に感謝します！ - `specs` / `changes` という名前のストアがルート選択を誤らせる問題を修正しました。ストアのメタデータを持つディレクトリを親の計画用ディレクトリとはみなさないため、`~/openspec/specs` などがあってもホームをプロジェクトルートと誤認しません。通常のプロジェクトの `openspec/specs/` / `openspec/changes/` は変更しません。

- [#1880](https://github.com/Fission-AI/OpenSpec/pull/1880) [`9f8dec5`](https://github.com/Fission-AI/OpenSpec/commit/9f8dec5dd937da78bbdaeff5e5dfd041bb43cf5c) [@dwin-gharibi](https://github.com/dwin-gharibi) に感謝します！ - `openspec store remove` の削除先の内側に別の登録済みストアがあれば、削除を拒否します。登録ロック内で確認し、該当ストアと先に実行する `openspec store unregister` を示します。サブモジュールなどの入れ子の未コミット作業を巻き込んで削除する問題を防ぎます。兄弟ディレクトリのストアと、入れ子の登録自体の扱いは変わりません。

- [#1884](https://github.com/Fission-AI/OpenSpec/pull/1884) [`5d22145`](https://github.com/Fission-AI/OpenSpec/commit/5d221456e57feb9277de40482fade427201b9bdb) [@dwin-gharibi](https://github.com/dwin-gharibi) に感謝します！ - `openspec store setup --no-init-git` で既存 Git リポジトリ内にストアを作成できます。Git を初期化しない場合は入れ子のリポジトリ検査を省き、親の remote も記録しません。既定の setup と明示的な `--init-git` は引き続き拒否します。

- [#1862](https://github.com/Fission-AI/OpenSpec/pull/1862) [`8fc65b7`](https://github.com/Fission-AI/OpenSpec/commit/8fc65b7f70c4bd730a1dbe500cbe165d156f3c58) [@dwin-gharibi](https://github.com/dwin-gharibi) に感謝します！ - CommonMark の全リスト記号でタスクを数えます。`-` / `*` に加え、`+`、`1.`、`1)`（番号は最大9桁）のチェックボックスを、list、status、view、apply 指示、validate --archived、archive の未完了確認で扱います。入れ子、CRLF、記号直後の空白省略にも対応し、番号検査も同じ対象を読み取ります。チェックボックスのない通常のリスト項目は数えません。

- [#1777](https://github.com/Fission-AI/OpenSpec/pull/1777) [`3312af4`](https://github.com/Fission-AI/OpenSpec/commit/3312af4799eb162d3ddb7804d643ace5282c22cb) [@clay-good](https://github.com/clay-good) に感謝します！ - 生成する proposal、spec、design、tasks の先頭に第1レベル見出しを追加し、markdownlint の MD041 を防ぎます。`openspec schema init` の独自テンプレートも同様です。

  提案のタイトルがテンプレートどおりの `# Proposal` の場合、`openspec show --json` と `openspec change list --json` は引き続き変更 ID を名前に使います。

- [#1778](https://github.com/Fission-AI/OpenSpec/pull/1778) [`7de2404`](https://github.com/Fission-AI/OpenSpec/commit/7de24044ef4c635f634b78fa6bc4b5905967bfd8) [@clay-good](https://github.com/clay-good) に感謝します！ - 一覧にない AI ツール向けの汎用選択肢を見つけやすくしました。init は「Other / Universal（共有 .agents スキル）」を表示し、`universal`、`other`、`generic`、`custom`、`proprietary`、`unlisted`、`unsupported`、`vendor-neutral`、`agents.md` で検索できます。検索結果がない場合と `--tools <unknown>` のエラーでも案内します。検索は句読点・記号も受け付け、`.agents` や `amazon-q` を入力できます。

- [#1876](https://github.com/Fission-AI/OpenSpec/pull/1876) [`605d9e7`](https://github.com/Fission-AI/OpenSpec/commit/605d9e7a2bb5c1bab90268933f9b84ff1eb8807c) [@dwin-gharibi](https://github.com/dwin-gharibi) に感謝します！ - 解析不能なグローバル設定を暗黙に上書きしないようにしました。JSON の誤記や、ルートが `null`・配列・文字列などの場合、テレメトリーと更新確認は停止扱いにします。`config set` / `unset` / `profile` はファイル名と `openspec config edit` を案内して拒否します。`config reset --all` による置き換え、既存の不正 JSON 警告、正常な設定や設定がない場合の動作は維持します。

- [#1840](https://github.com/Fission-AI/OpenSpec/pull/1840) [`fede536`](https://github.com/Fission-AI/OpenSpec/commit/fede536c27e03c1aaa3c17caffa837f483d9e9b9) [@clay-good](https://github.com/clay-good) に感謝します！ - `/opsx:update` の書き込み承認手順を統一しました。手順4は会話内に修正案を提示し、手順5がユーザーの承認後にすべてのアーティファクト書き込みを行います。「要求された編集を適用」と「各修正の承認を待つ」の矛盾を解消します。[#1836](https://github.com/Fission-AI/OpenSpec/issues/1836) を修正。

- [#1858](https://github.com/Fission-AI/OpenSpec/pull/1858) [`db560ae`](https://github.com/Fission-AI/OpenSpec/commit/db560ae33f565b76ebbc040782ec7007295e8133) [@dwin-gharibi](https://github.com/dwin-gharibi) に感謝します！ - 見出しだけのシナリオを validate が有効と扱う問題を修正しました。archive と共通の `hasScenarioBody` と本文境界で判定し、該当要件名と、本文のない見出しは数えないことを表示します。フェンスやより深い見出しだけの本文は有効です。実体のあるシナリオが1件でもある要件と本仕様の検証は従来どおりです。

- [#1774](https://github.com/Fission-AI/OpenSpec/pull/1774) [`09984b8`](https://github.com/Fission-AI/OpenSpec/commit/09984b824254f9e35bcdf628fdb052a689a57f37) [@clay-good](https://github.com/clay-good) に感謝します！ - ### バグ修正

  - **チェックボックスのないタスクリストを検出**：追跡対象のタスクファイルにリスト項目はあるのにチェックボックスが1つもない場合、`openspec validate` が警告し、最初の該当行を示します。

- [#1852](https://github.com/Fission-AI/OpenSpec/pull/1852) [`5f5914e`](https://github.com/Fission-AI/OpenSpec/commit/5f5914e7f7a817262c7564ac92694db833564978) [@clay-good](https://github.com/clay-good) に感謝します！ - 各ワークフロースキルの説明に `openspec propose`、`opsx apply` などユーザーが入力する表現を追加しました。CLI で手作業する依頼と誤認せず、対応ワークフローを選べるようにします。`openspec update` で反映できます。生成物を更新する実在の CLI `openspec update` は対象とせず、変更更新ワークフローは `openspec update change` に対応付けます。コマンドのみの導入は変更しません。[#1221](https://github.com/Fission-AI/OpenSpec/issues/1221) を修正。

## 1.13.0

- **[OpenSpec-J]** upstream v1.13.0 に追従。apply の警告と依存関係の案内、提案前のコンテキスト確認、既存仕様の調査手順、追加ワークフローの案内を日本語化しました。既存の日本語訳と日本語版固有の設定を維持しています。
- **[OpenSpec-J]** 再初期化時に既存のワークフロー構成を保存する理由を明記し、proposeを新機能と誤解させる案内を修正。doctorの診断対象とproposeの変更ディレクトリの説明も明確化
- **[OpenSpec-J]** 翻訳棚卸し: `buildLaunchCommand` のメンバー未指定・workspace-file の相対パスに関するエラー2件を日本語化しました。

### マイナー変更

- [#1783](https://github.com/Fission-AI/OpenSpec/pull/1783) [`8ba4ac1`](https://github.com/Fission-AI/OpenSpec/commit/8ba4ac1b16a33830a766f0c03d224d516b6a90ce) [@clay-good](https://github.com/clay-good) に感謝します！ - 仕様差分がない変更を apply が警告するようになりました。従来はスキーマの `apply.requires` だけで実装可否を判定していたため、仕様より先に `tasks.md` を作ると、`openspec validate` では拒否される仕様差分のない状態でも実装可能と表示されていました。`openspec instructions apply` はテキストと `--json` の両方で不足を警告し、仕様を作成するか `skip_specs: true` を宣言するよう案内します。仕様がある変更、`skip_specs` を宣言した変更、必須アーティファクトが不足している変更には影響しません。

  apply がブロックされている場合は、直接の依存先だけでなく、依存関係全体を案内します。提案だけがある変更に対して従来は `Missing artifacts: tasks` と表示し、tasks が依存する仕様の不足を示していませんでした。`--json` の `missingPrerequisites` には、作成順に不足アーティファクトを返します。復旧手順には、`core` プロファイルに含まれない `openspec-continue-change` スキルではなく、`openspec instructions <artifact> --change <name>` コマンドを示します。

### パッチ変更

- [#1798](https://github.com/Fission-AI/OpenSpec/pull/1798) [`aedf4d0`](https://github.com/Fission-AI/OpenSpec/commit/aedf4d0c64c4bdde2e21f199aee93fa0d598c33e) [@dwin-gharibi](https://github.com/dwin-gharibi) に感謝します！ - archive がフェンス付きコードブロック内の空行を書き換える不具合を修正しました。`buildUpdatedSpec` は文書の断片を結合する際、文書全体の連続する空行をまとめていたため、サンプル中の空行もアーカイブのたびに削除されていました。YAML のブロックスカラー、Python、期待出力のフィクスチャ、Markdown 内の Markdown など、空白に意味がある記述に影響していました。既存の構造解析と同じ `buildCodeFenceMask` を使い、フェンスの外側だけで空行をまとめます。外側の挙動は変わらず、空白文字を含む行は空行として扱いません。[#1797](https://github.com/Fission-AI/OpenSpec/issues/1797) を修正。

- [#1800](https://github.com/Fission-AI/OpenSpec/pull/1800) [`fadac3e`](https://github.com/Fission-AI/OpenSpec/commit/fadac3e1c927bf5180ce82c806435c61db5d5adb) [@dwin-gharibi](https://github.com/dwin-gharibi) に感謝します！ - `*` と `+` の箇条書きで記述した削除・改名を正しく読み取るようになりました。CommonMark は `-`、`*`、`+` を認めていますが、`## REMOVED Requirements` の箇条書きと `## RENAMED Requirements` の `FROM:` / `TO:` 行は `-` しか認識していませんでした。他の記号では操作が無視され、validate と archive が成功しても要件が残ったままになっていました。両形式とも `[-*+]` に対応します。`FROM:` / `TO:` の箇条書き記号は引き続き省略でき、`### Requirement:` 見出し形式も変更しません。[#1799](https://github.com/Fission-AI/OpenSpec/issues/1799) を修正。

- [#1802](https://github.com/Fission-AI/OpenSpec/pull/1802) [`8251763`](https://github.com/Fission-AI/OpenSpec/commit/8251763ecdc349a0a1484f09da85f7e5c33f4836) [@dwin-gharibi](https://github.com/dwin-gharibi) に感謝します！ - 同じ見出しの仕様差分セクションをすべて適用するようになりました。従来は見出しをキーに本文を保存していたため、`## ADDED Requirements` が複数あると前の本文を上書きし、大文字・小文字だけが異なる見出しでは最初の一致しか読み取っていませんでした。破棄された要件を検証やマージが認識できず、validate と archive が成功してもレビューした仕様差分の一部が反映されない状態になっていました。セクションをリストで保持し、一致する本文をすべて読み取ります。診断の行番号は各セクションの元の位置を維持します。改名ペアはセクションごとに読み取り、別セクションの `FROM:` と `TO:` を組み合わせません。OpenSpec の構文をフェンス付きの例に含めた場合も対象です。[#1801](https://github.com/Fission-AI/OpenSpec/issues/1801) を修正。

- [#1657](https://github.com/Fission-AI/OpenSpec/pull/1657) [`6d2dbe6`](https://github.com/Fission-AI/OpenSpec/commit/6d2dbe62d3386ac0df576136759775678102acf2) [@clay-good](https://github.com/clay-good) に感謝します！ - 提案の計画前に、選択したプロジェクトまたはストアのルートからプロジェクトコンテキストを読み込むようになりました。設定の優先順位と検証上の制限を適用します。ルートがない場合は暗黙に作成せず、ファイルを書き込まずに停止して初期化を案内します。

- [#1700](https://github.com/Fission-AI/OpenSpec/pull/1700) [`3915db7`](https://github.com/Fission-AI/OpenSpec/commit/3915db763ad5394b29cdd895c87a91c837313ae8) [@clay-good](https://github.com/clay-good) に感謝します！ - 生成する案内に、既存仕様の一覧取得と読み取り手順を追加しました。従来は進行中の変更一覧を返す `openspec list --json` だけが各所にあり、エージェントが仕様を調べるつもりで変更を列挙することがありました。explore スキルとコマンドは `openspec list --specs` による仕様一覧も示し、変更一覧との違いを説明します。spec-driven の `proposal` と `specs` の指示にも、既存機能の調査と仕様差分のパスを確認するコマンドを追加しました。一覧と読み取りの両方に `--store "<id>"` を渡し、`openspec show "<spec-id>" --type spec --json --no-scenarios` で同じルートの機能を読み取ります。[#1689](https://github.com/Fission-AI/OpenSpec/issues/1689) を修正。

  シナリオを除いた読み取りは概要の確認に限ります。既存の対応範囲や変更内容を判断する前に、関連する仕様をシナリオも含めて全文読み取ります。

- [#1779](https://github.com/Fission-AI/OpenSpec/pull/1779) [`3c6d318`](https://github.com/Fission-AI/OpenSpec/commit/3c6d318b837f443d1aabf969ce368e78ae12e891) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec init` と `openspec update` が、プロファイルに含まれないワークフローと追加方法を案内するようになりました。未インストールのコマンドを設定不備と誤認しにくくなります。

- [#1808](https://github.com/Fission-AI/OpenSpec/pull/1808) [`d9e1a28`](https://github.com/Fission-AI/OpenSpec/commit/d9e1a28c38927e6d649781976cd1a753e28973af) [@dwin-gharibi](https://github.com/dwin-gharibi) に感謝します！ - コマンドファイルが破損しているのに `openspec update` が最新と報告する不具合を修正しました。従来はスキルファイルの `generatedBy` バージョンだけを確認していたため、コマンドファイルを手動編集したり途中で切れたりしても、`--force` なしでは修復されませんでした。削除されたファイルはすでに検出できていました。今後は既存の内容比較も使ってコマンドファイルを確認します。スキルとコマンドの両方を生成するツールが対象です。コマンドのみの経路は変更せず、配布モードでコマンドを生成しないツールでは比較を省略します。[#1807](https://github.com/Fission-AI/OpenSpec/issues/1807) を修正。

- [#1782](https://github.com/Fission-AI/OpenSpec/pull/1782) [`c170dc7`](https://github.com/Fission-AI/OpenSpec/commit/c170dc77adbe868ce731e07df2806a7ca8fcb4ec) [@clay-good](https://github.com/clay-good) に感謝します！ - シナリオの箇条書きが複数行にわたる仕様で、`retire_capabilities` が廃止を拒否する不具合を修正しました。継続行をマージで扱えない内容として数えていたため、廃止をブロックし、マーカーを案内するヒントも表示していませんでした（[#1780](https://github.com/Fission-AI/OpenSpec/issues/1780)）。`+` の箇条書きにも対応します。従来は `-` と `*` しか認識せず、`+` を使ったシナリオを未処理の内容とみなして廃止できませんでした。

## 1.12.0

- **[OpenSpec-J]** 動作確認で見つかった `verify` の誤訳、ワークフローの用語混在・翻訳漏れ・ゼロ幅文字、CLI の表示と句読点を修正。Codex の共有スキル参照を日本語化し、旧形式との互換性を維持
- **[OpenSpec-J]** OpenSpec v1.12.0 の upstream 変更を取り込み、CLI、初期化・更新フロー、OPSX ワークフロー、ドキュメントの追加・変更された人間向け文言を日本語化
- **[OpenSpec-J]** SourceCraft Code Assistant、`openspec validate --report findings`、空ディレクトリ保持、共通 IDE 再起動案内に対応し、静的配布スキルと parity ハッシュを再生成
- **[OpenSpec-J]** 翻訳棚卸し: シェル補完、設定表示、OpenSpec ルート検出エラー、テレメトリー通知に残っていた英語文言を日本語化

### マイナー変更

- [#1171](https://github.com/Fission-AI/OpenSpec/pull/1171) [`44a39eb`](https://github.com/Fission-AI/OpenSpec/commit/44a39eb24b7ca0f2cf08df697888c3b1e9818a5a) [@aleksandr4842](https://github.com/aleksandr4842) に感謝します！ - SourceCraft Code Assistant の VS Code 拡張機能で、プロジェクトスキルとコマンドを利用できるようになりました。

- [#1713](https://github.com/Fission-AI/OpenSpec/pull/1713) [`db03c6c`](https://github.com/Fission-AI/OpenSpec/commit/db03c6c4b0ef8a05308497482bdc5fc4dd151569) [@Marzx13](https://github.com/Marzx13) に感謝します！ - ### 新機能

  - 明示的に指定した一括検証の範囲で利用できる `openspec validate --report findings` を追加しました。全件実行時の集計と終了コードは維持しながら、エラー・警告・情報がある項目だけを返します。JSON 出力にはレポート種別と検証範囲が含まれ、人間向け出力には各検出事項のパスとメッセージが表示されます。既定の完全レポートに変更はありません。

### パッチ変更

- [#1710](https://github.com/Fission-AI/OpenSpec/pull/1710) [`a4fcdbe`](https://github.com/Fission-AI/OpenSpec/commit/a4fcdbece6f4f7ce86fbd57230be2753945020ba) [@ryandemelo](https://github.com/ryandemelo) に感謝します！ - 検証中に見つかった仕様差分のマージ競合を、終了コードを変えずに情報レベルの検出事項として報告するようにしました。成功したテキストレポートにも表示されます。また、読み取れない本仕様を存在しない仕様と誤認しないよう、ファイルシステムの読み取りエラーを維持します。

  助言目的のマージ事前検査で入力を解決できない場合も、検証レポートの内容を失わないようにしました。

- [#1017](https://github.com/Fission-AI/OpenSpec/pull/1017) [`b976106`](https://github.com/Fission-AI/OpenSpec/commit/b976106d954a0eebbf94ec26b056208968313a4d) [@DanRioDev](https://github.com/DanRioDev) に感謝します！ - explore モードのガイダンスを改善しました。依存関係を踏まえた有用な質問を行い、既定の選択肢を提案し、リポジトリを調べれば分かる事実をユーザーへ尋ねる前にコードベースを確認します。

- [#1737](https://github.com/Fission-AI/OpenSpec/pull/1737) [`98bf53e`](https://github.com/Fission-AI/OpenSpec/commit/98bf53e59ec91eb71de4ed0e8036459de7352585) [@clay-good](https://github.com/clay-good) に感謝します！ - propose と fast-forward の各ワークフローで、アーティファクトを作成する前に関連するプロジェクトコード、テスト、ドキュメントを調べるよう案内します。基本的な調査を実装タスクへ先送りせず、既存の実装を計画へ反映できるようになりました。

- [#786](https://github.com/Fission-AI/OpenSpec/pull/786) [`0296401`](https://github.com/Fission-AI/OpenSpec/commit/0296401b823726ae6a8d8505104e95c7899b3056) [@Br1an67](https://github.com/Br1an67) に感謝します！ - 初期化後も空の OpenSpec ディレクトリを Git で保持するようにしました。init を再実行すると、不足しているディレクトリマーカーが復元されます。既存ファイルを上書きしたり、マーカーのシンボリックリンクをたどったりすることはありません。

- [#1725](https://github.com/Fission-AI/OpenSpec/pull/1725) [`cd72444`](https://github.com/Fission-AI/OpenSpec/commit/cd724449aced1655eb513f3207600bec074c7588) [@aron-intframe](https://github.com/aron-intframe) に感謝します！ - `openspec init` と `openspec update` で、IDE の再起動案内を共通化しました。コマンドの場合は「IDEを再起動してコマンドを再読み込みしてください。」、スキルの場合は「IDEを再起動してスキルを再読み込みしてください。」と表示します。ワークフローを削除した場合にも対応し、新しいファイルを生成したとは案内しません。

## 1.11.0

- **[OpenSpec-J]** OpenSpec v1.11.0 の upstream 変更を取り込み、CLI、スキーマ、OPSXワークフロー、Webサイトの追加・変更された人間向け文言を日本語化
- **[OpenSpec-J]** `openspec status --all`、`openspec show --diff`、安全な `schema init --default`、Purposeプレースホルダー検証に対応
- **[OpenSpec-J]** 日本語の `入力` 見出しで OpenCode と Command Code に引数を渡す互換処理を全角コロンにも対応させ、静的配布スキルとparityハッシュを再生成

### マイナー変更

- [#1301](https://github.com/Fission-AI/OpenSpec/pull/1301) [`a7353ae`](https://github.com/Fission-AI/OpenSpec/commit/a7353aea9a0b23762602badf5055a157a76f62b1) [@m-tanner](https://github.com/m-tanner) に感謝します！ - すべてのアクティブな変更を、変更ごとにCLIを起動せず1つのプロセスで報告する `openspec status --all` を追加しました。`--all --json` は変更名順の単一エンベロープ `{ "changes": [ <status>, ... ], "root" }` を出力します。読み込みに失敗した変更は全体を中断せず、その位置に `{ "changeName", "status": [diagnostic] }` として格納されます。一部に失敗がある場合、テキスト・JSONの両モードで完全なJSONエンベロープを維持したまま終了コード1を返します。`--change` とは同時に指定できません。

- [#980](https://github.com/Fission-AI/OpenSpec/pull/980) [`dd7cea3`](https://github.com/Fission-AI/OpenSpec/commit/dd7cea3ffed4a22421dce02f54c37c4f076b44f0) [@bsmedberg-xometry](https://github.com/bsmedberg-xometry) に感謝します！ - `show` に `--diff` を追加しました。デルタ要件のブロック全体を再表示する代わりに、本仕様で置き換える要件との差分を表示します。MODIFIED要件には維持する全シナリオを含める必要があるため、従来はファイルを手作業で比較しなければ実際の変更点を把握できませんでした。`openspec show <change> --diff` は、要件ごとに色付きのunified diff（追加は緑、削除は赤）、ADDED要件の全文、REMOVED要件に記述されたReason/Migration、RENAMED要件のFROM/TOを表示します。同じデルタ内で名前変更と内容変更を行う要件は、旧名称の要件と比較します。`--json --diff` は既存のペイロード形式を維持し、該当するMODIFIEDデルタだけに `diff` と `warning` フィールドを追加します。本仕様は変更と同じルートから解決されるため、`--store <id>` を指定するとそのストアの仕様と比較します。`--diff` を付けない `openspec show <change>` の出力は従来どおりです。

### パッチ変更

- [#830](https://github.com/Fission-AI/OpenSpec/pull/830) [`109f81f`](https://github.com/Fission-AI/OpenSpec/commit/109f81f17d3bb99eb6fb2c9a33ec9e8ab0680bb2) [@alfred-openspec](https://github.com/alfred-openspec) に感謝します！ - Antigravityのスキルとワークフローを `.agents/` に出力し、他ツールと共有するスキルツリーの所有権を調整するとともに、既存の `.agent/` インストールを安全に移行するようにしました。

- [#1712](https://github.com/Fission-AI/OpenSpec/pull/1712) [`04b37ac`](https://github.com/Fission-AI/OpenSpec/commit/04b37ac1d5c852385d2effbff196ddb4fdd1700c) [@Marzx13](https://github.com/Marzx13) に感謝します！ - archiveで要件名を変更した際、名前を変えたブロックを仕様末尾へ移動せず、元の位置を維持するようにしました。

- [#1716](https://github.com/Fission-AI/OpenSpec/pull/1716) [`7010e26`](https://github.com/Fission-AI/OpenSpec/commit/7010e268907598c385eb6686699928fbd5a3a733) [@aymanxdev](https://github.com/aymanxdev) に感謝します！ - exploreスキルがファイルを作成・編集・移動・削除できるコマンドやツールを使う前に、対象範囲を明示した確認を必須にしました。従来のガードレールでは「ユーザーが依頼した場合」にスキル自身の確認質問への回答も含まれ得たため、エージェントが設計の相談を作業開始の承認と解釈し、依頼されていないスキーマ作成や `openspec/config.yaml` の編集を始める可能性がありました。スキルと `/opsx:explore` コマンドは、作成・変更を提案するアーティファクトやファイルを具体的に示し、明確なyes/no質問を行い、別メッセージで確認を得るまで書き込まないようエージェントへ指示します。読み取り専用のコマンドやツールは確認なしで引き続き利用でき、承認済みの範囲を広げる場合は改めて確認が必要です。

- [#1199](https://github.com/Fission-AI/OpenSpec/pull/1199) [`ab81a4b`](https://github.com/Fission-AI/OpenSpec/commit/ab81a4b43a7bd769b1d2a33457b7b708b8c52516) [@leo-ar](https://github.com/leo-ar) に感謝します！ - Fish補完を改善し、対象が実際のパスである場合を除いて、コマンド、サブコマンド、フラグ、位置番号付き引数の補完がファイルシステム候補へフォールバックしないようにしました。

- [#1010](https://github.com/Fission-AI/OpenSpec/pull/1010) [`e5e350d`](https://github.com/Fission-AI/OpenSpec/commit/e5e350d04b5d635b56846f46a212b097cd00eeb6) [@Dansyuqri](https://github.com/Dansyuqri) に感謝します！ - exploreモードの図をプレーンASCIIで描くようにしました。exploreスキルと `/opsx:explore` コマンドの作例では、端末・フォント・ロケールによって表示幅が変わるUnicodeの罫線・矢印・マーカー文字を使用していました。エージェントがこの形式を模倣すると、余白付きボックスや整列した表がずれることがありました。

- [`2fa679f`](https://github.com/Fission-AI/OpenSpec/commit/2fa679f180424d46ce7d8789eb85138397844a89) [@ryandemelo](https://github.com/ryandemelo) に感謝します！ - `schema init --default` がスキーマをインストールする前に設定変更を検証してステージングし、いずれかのインストールに失敗した場合は両方のファイルをロールバックするようにしました。作成されるステージング・バックアップディレクトリはスキーマ検出から除外されるため、実際のスキーマ候補として表示されません。

- [#1671](https://github.com/Fission-AI/OpenSpec/pull/1671) [`126c5d6`](https://github.com/Fission-AI/OpenSpec/commit/126c5d6c59d63b7e70314bcc776104c7cc548819) [@kitimark](https://github.com/kitimark) に感謝します！ - `openspec validate` が、新規機能のarchive時に書かれるプレースホルダーのままの `## Purpose` を成功扱いせず報告するようにしました。プレースホルダーは簡潔すぎる記述を検出する50文字の下限より長いため、Purposeが未記述であることを示す文そのものが、未記述を見つけるための検査を通過していました。つまり、Purposeが `Does stuff.` の仕様は `--strict` で失敗する一方、実質的に何も書かれていない仕様は成功し、どのコマンドも成功を報告したままプレースホルダーを残し続けることができました。

  警告として報告するため、すでにディスク上にプレースホルダーがあるプロジェクトも既定の検証には引き続き成功し、`--strict` の場合だけ失敗します。デルタ内の `## Purpose` は機能作成時にしか読み込まれず既存のPurposeを置き換えられないため、メッセージでは本仕様を直接編集するよう案内します。

  誤検出を避けるため、検出範囲は限定しています。archiveが生成するプレースホルダーは、書き込み側と同じ定義を使い、Purpose内のどこに現れても認識します。それ以外はPurposeの冒頭が `TBD` または `TODO` の場合だけ対象となるため、`The retry budget is TBD pending benchmarks` は有効なPurposeとして扱われ、`TBDs` のような単語もマーカーにはなりません。Purpose内のフェンス付きコードはPurpose自身の記述ではなく引用内容とみなすため、プレースホルダーについて説明する仕様は検証に成功します。空のPurposeの扱いは変わりません。また、プレースホルダーとして報告したPurposeを「短すぎる」と重ねて報告しないため、`TBD` だけの場合も指摘は2件ではなく1件です。

  `openspec archive` への影響はありません。再構築した仕様を `--strict` なしで検証するため、archiveが出力した仕様は従来どおり検証に成功し、archiveが書き込む文言も変更されません。

## 1.10.0

- **[OpenSpec-J]** OpenSpec v1.10.0 の upstream 変更を取り込み、ドキュメント、スキーマ、CLI、OPSXワークフローの追加・変更された人間向け文言を日本語化
- **[OpenSpec-J]** `openspec init --language`、Zed Agent、初回シェル補完案内、仕様廃止時の安全な診断、条件付きIDE再起動に対応
- **[OpenSpec-J]** OpenCodeの引数挿入を英語・日本語の入力見出しに対応させ、日本語テンプレートでも `$ARGUMENTS` を確実に渡す互換処理を追加
- **[OpenSpec-J]** 静的配布スキルを再生成し、テンプレートparityハッシュと日本語版テスト期待値を更新

### マイナー変更

- [#1685](https://github.com/Fission-AI/OpenSpec/pull/1685) [`c747ed1`](https://github.com/Fission-AI/OpenSpec/commit/c747ed1f34459ca6bc15d43ad9f68dfdf7750875) [@clay-good](https://github.com/clay-good) に感謝します！ - 新規プロジェクトのアーティファクト記述言語を設定する `openspec init --language <language>` を追加しました。

### パッチ変更

- [#1704](https://github.com/Fission-AI/OpenSpec/pull/1704) [`7276c6c`](https://github.com/Fission-AI/OpenSpec/commit/7276c6c26832f699a63544302d38b1af8ddb9844) [@clay-good](https://github.com/clay-good) に感謝します！ - npm の `postinstall` スクリプトを廃止しました。シェル補完の案内は、対話端末でのCLI初回実行時に標準エラーへ一度だけ表示し、補完が導入済みなら表示しません。公開パッケージは `preinstall` / `install` / `postinstall` を宣言しないため、レジストリからのインストール時にOpenSpecのコードは実行されません。案内は `OPENSPEC_NO_COMPLETIONS=1` で抑止できます。

- [#1656](https://github.com/Fission-AI/OpenSpec/pull/1656) [`a72a74d`](https://github.com/Fission-AI/OpenSpec/commit/a72a74de6571c26fd79a193bb33fa3b8e1a767fb) [@clay-good](https://github.com/clay-good) に感謝します！ - ### バグ修正

  - `openspec update` はIDE内で動作するツールを更新した場合だけ、IDEの再起動を案内します。Claude Code、Codex、Gemini CLIなどのCLIツールでは不要な再起動案内を表示しません。

- [#1703](https://github.com/Fission-AI/OpenSpec/pull/1703) [`9643888`](https://github.com/Fission-AI/OpenSpec/commit/9643888a7525467c7a076bfec9bb075910e78bb8) [@clay-good](https://github.com/clay-good) に感謝します！ - spec-driven の `specs` 指示で、本仕様の読み取りと編集にストア対応ルートを使うよう修正しました。MODIFIED手順と残った `TBD` Purposeの修正先に `<planningHome.root>/openspec/specs/...` を使うため、`--store`、プロジェクトの `store:` ポインター、グローバル既定ストアのいずれでも正しい仕様を参照します。[#1702](https://github.com/Fission-AI/OpenSpec/issues/1702) を修正しました。

- [#1699](https://github.com/Fission-AI/OpenSpec/pull/1699) [`18688c8`](https://github.com/Fission-AI/OpenSpec/commit/18688c8b27820da3435a47a7f11e90073724b728) [@clay-good](https://github.com/clay-good) に感謝します！ - archiveで最後の要件を削除した仕様に、マージで安全に扱えない内容が残る場合の案内を追加しました。中止時に妨げとなる行と、適用できない `retire_capabilities` マーカーを報告します。端末へ表示するユーザー記述内容から制御文字を除去し、長さも制限します。

- [#1660](https://github.com/Fission-AI/OpenSpec/pull/1660) [`7da3f34`](https://github.com/Fission-AI/OpenSpec/commit/7da3f34fb66d602bd987caa7dddcf3d6621e7d44) [@clay-good](https://github.com/clay-good) に感謝します！ - 生成する各タスクに、完了を検証する方法の記載を必須としました。

## 1.9.0

- **[OpenSpec-J]** OpenSpec v1.8.0〜v1.9.0 の upstream 変更を取り込み、README・ドキュメント・スキーマ・CLI・OPSX ワークフローの追加／変更された人間向け文言を日本語化
- **[OpenSpec-J]** `agents`／Command Code のツール対応、GitHub Copilot クラウドエージェント、ストア選択、`validate --archived` などの新機能に伴う案内・エラー・進捗表示を日本語化
- **[OpenSpec-J]** Command Code／Oh My Pi／Pi の入力見出し検出を `Input`／`入力` の両方に対応させ、日本語テンプレートでも引数プレースホルダーの挿入と再生成時の重複防止を維持
- **[OpenSpec-J]** 日本語テンプレートから静的配布用 `skills/` を再生成し、v1.9.0 の生成内容と parity ハッシュを更新
- **[OpenSpec-J]** README の同期元バージョンと npm パッケージバージョンを OpenSpec v1.9.0 に更新

### マイナー変更

- [#1622](https://github.com/ayumuwall/OpenSpec-J/pull/1622) [`59c16a4`](https://github.com/ayumuwall/OpenSpec-J/commit/59c16a4461254ed984d1d5e29d00af1a5610035a) [@clay-good](https://github.com/clay-good) に感謝します！ - ### 新機能

  - **Command Code のコマンドアダプター** — Command Code をアダプター対応の正式なツールとして追加しました。`openspec init` は `.commandcode/skills/` のスキルとともに `.commandcode/commands/opsx-<id>.md`（`/opsx-<id>` として実行）へ OpenSpec コマンドを生成し、Command Code が文書化しているカスタムスラッシュコマンドの形式に合わせます。

- [#1613](https://github.com/ayumuwall/OpenSpec-J/pull/1613) [`42d7f67`](https://github.com/ayumuwall/OpenSpec-J/commit/42d7f673bc5f13378451267c8a9d0c23f63a2d1a) [@Angelthebestone](https://github.com/Angelthebestone) に感謝します！ - ### 新機能

  - **Command Code 対応** — `openspec init` が、アダプターを使わないスキル専用ツールとして Command Code をサポートします。OpenSpec スキルは `.commandcode/skills/` にインストールされ、Command Code 本来のスキル形式に合わせて `/openspec-*` コマンドとして呼び出せます。

- [#1604](https://github.com/ayumuwall/OpenSpec-J/pull/1604) [`83be9d1`](https://github.com/ayumuwall/OpenSpec-J/commit/83be9d113e8310789c281f7c8a00ed4fad191dd5) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec validate --archived` を追加しました。`changes/archive/` 配下のすべての変更で `tasks.md` のチェックボックスが完了しているかを任意で検査し、未完了があれば非ゼロ終了します。通常の validate はアクティブな変更だけを見るため、この検査では未完了のままアーカイブされた変更を検出でき、pre-commit または CI フック向けです（[#205](https://github.com/ayumuwall/OpenSpec-J/issues/205)）。これは独立したスコープであり、既存の `validate` の呼び出しを変更せず、適用済み仕様デルタの再検証も行いません。

### パッチ変更

- [#1530](https://github.com/ayumuwall/OpenSpec-J/pull/1530) [`bf5099e`](https://github.com/ayumuwall/OpenSpec-J/commit/bf5099e39fdb5d7bde2adc84f49ea93afd7463e9) [@clay-good](https://github.com/clay-good) に感謝します！ - apply ワークフローが、想定外のスコープを隠さず報告するようエージェントへ案内します。タスクに仕様を超える作業が必要なとき、`/opsx:apply` のスキルとコマンドのガイダンスは、指定された振る舞いを暗黙に狭めたり、延期したり、単純化したりせず、追加スコープを報告するために停止するよう指示します。また、指定された振る舞いを完全に実装した場合にのみタスクを完了にします。 [#1529](https://github.com/ayumuwall/OpenSpec-J/issues/1529) を修正しました。

- [#1603](https://github.com/ayumuwall/OpenSpec-J/pull/1603) [`9ae75c8`](https://github.com/ayumuwall/OpenSpec-J/commit/9ae75c86efe5d326ffa7ca5a3fd64b1f1e7728c2) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec archive` が、リダイレクトまたはキャプチャされた stdout へ端末エスケープコードを書き込まなくなりました。stdout が端末でない場合にも確認プロンプトと引数なし時の変更選択画面が ANSI カーソル移動シーケンスでライブ UI を描画していたため、リダイレクト先のログを汚し、一部の非対話ホストでは出力をディスクが埋まるまで増やし得る無限レンダリングループを起こしていました。stdout または stdin が端末でない場合、archive は確認をプレーンテキストで読み取り、引数なしの場合はメニューを描画せず先に変更名を渡すよう求めます。パイプ入力（`printf 'y\n' | openspec archive …`）と `--yes` の動作、および対話端末の動作は変わりません。 [#1526](https://github.com/ayumuwall/OpenSpec-J/issues/1526) を修正しました。

- [#1528](https://github.com/ayumuwall/OpenSpec-J/pull/1528) [`9425897`](https://github.com/ayumuwall/OpenSpec-J/commit/942589741de35f1b8896b410d7ea70295bb137c0) [@Marzx13](https://github.com/Marzx13) に感謝します！ - 再構築する仕様を、末尾の改行が正確に 1 つとなるよう正規化しました。以前は `## Requirements` セクションが末尾の仕様を再構築すると、末尾に空行（`\n\n`）が残り、sync または archive の後に Markdown の空白検査が失敗していました。Requirements セクション後の内部の間隔と内容は変わりません。

- [#1640](https://github.com/ayumuwall/OpenSpec-J/pull/1640) [`610b78f`](https://github.com/ayumuwall/OpenSpec-J/commit/610b78f6554e8aabfa294df53962428ff85c8b76) [@clay-good](https://github.com/clay-good) に感謝します！ - デルタ同期時に仕様の `## Requirements` 見出しの前後にある空行を保つようにしました。`openspec archive` は `openspec/specs/<capability>/spec.md` を各部分の間に改行だけを入れて再構築していたため、見出しの前後の空行が失われ、生成後のファイルで Markdown の空白検査が失敗していました。再構築後もこの間隔を保持します。 [#1625](https://github.com/ayumuwall/OpenSpec-J/issues/1625) を修正しました。[@jwang513](https://github.com/jwang513) にも感謝します！ （[#1637](https://github.com/ayumuwall/OpenSpec-J/pull/1637)）

- [#1640](https://github.com/ayumuwall/OpenSpec-J/pull/1640) [`610b78f`](https://github.com/ayumuwall/OpenSpec-J/commit/610b78f6554e8aabfa294df53962428ff85c8b76) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec validate --all` と `openspec list --json` が、OpenSpec プロジェクト外で暗黙に成功しなくなりました。ルートがないディレクトリでは、以前は現在のディレクトリを暗黙のルートとして解決し、終了コード 0 と空の結果を返していたため、CI やエージェントでは誤った成功になっていました。一括検証（`--all`、`--changes`、`--specs`）と `list` は既存ルートを必要とします（旧式プロジェクト向けの `openspec/project.md` フォールバックは維持）。直接検証と、意図的に暗黙ルートを使う他のワークフローは変わりません。 （[#1612](https://github.com/ayumuwall/OpenSpec-J/pull/1612)）

- [#1640](https://github.com/ayumuwall/OpenSpec-J/pull/1640) [`610b78f`](https://github.com/ayumuwall/OpenSpec-J/commit/610b78f6554e8aabfa294df53962428ff85c8b76) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec config` のワークフロー選択画面で `update` ワークフローを表示名付きにしました。12 個のワークフローのうち 11 個には分かりやすいラベルがありましたが、ユーザーが必ず使う 6 つの基本ワークフローの一つである `update` にはなく、生の ID と仮の説明が表示されていました。update-change テンプレートの古い「expanded-profile」という表現も「optional」へ改めました。 [#1627](https://github.com/ayumuwall/OpenSpec-J/issues/1627) を修正しました。 （[#1632](https://github.com/ayumuwall/OpenSpec-J/pull/1632)）

- [#1640](https://github.com/ayumuwall/OpenSpec-J/pull/1640) [`610b78f`](https://github.com/ayumuwall/OpenSpec-J/commit/610b78f6554e8aabfa294df53962428ff85c8b76) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec schema fork` が、元スキーマの YAML 整形を保持するようになりました。fork した `schema.yaml` の名前変更では、解析・再シリアライズによりコメントの削除、ブロックスカラー形式の変更（リテラルの `|` が `>` に変わるなど）、キー順序の変更が起こり、fork が元と一致しなくなっていました。YAML Document API を使って文書をその場で編集するため、コメント、スカラー形式、キー順序を維持します。 （[#1607](https://github.com/ayumuwall/OpenSpec-J/pull/1607)）

- [#1640](https://github.com/ayumuwall/OpenSpec-J/pull/1640) [`610b78f`](https://github.com/ayumuwall/OpenSpec-J/commit/610b78f6554e8aabfa294df53962428ff85c8b76) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec schemas` が、常に現在のディレクトリから読む代わりに、正規の OpenSpec ルート選択優先順位で解決するようになりました。`--store <id>` を受け付け、他のストア対応コマンドと同様に `--store-path` を拒否します。JSON 失敗時は共通の機械可読な診断を返し、成功時の既存の人間向け出力と素の JSON 配列は維持します。[@Patodo](https://github.com/Patodo) にも感謝します！ （[#1616](https://github.com/ayumuwall/OpenSpec-J/pull/1616)）

- [#1640](https://github.com/ayumuwall/OpenSpec-J/pull/1640) [`610b78f`](https://github.com/ayumuwall/OpenSpec-J/commit/610b78f6554e8aabfa294df53962428ff85c8b76) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec validate` が、`spec-driven` 変更における曖昧なタスク番号を警告します。解決済みタスクファイル間も含め、完全な深さでタスク ID が重複する場合、またはタスクの先頭番号が所属する `## N.` グループと一致しない場合が対象です。番号付きグループ外の数字らしい文字列は無視し、カスタムスキーマは明示的に有効化するまで変わりません。検査は直接・一括・非推奨の変更検証で実行されます。 [#1520](https://github.com/ayumuwall/OpenSpec-J/issues/1520) を完了しました。[@alectimison-maker](https://github.com/alectimison-maker) にも感謝します！ （[#1523](https://github.com/ayumuwall/OpenSpec-J/pull/1523)）

- [#1522](https://github.com/ayumuwall/OpenSpec-J/pull/1522) [`07dea6e`](https://github.com/ayumuwall/OpenSpec-J/commit/07dea6ed2faf71c8b9f4944d64246f2ff39eeffc) [@clay-good](https://github.com/clay-good) に感謝します！ - ### バグ修正

  - **旧版 Codex からの更新時に汎用の `agents` 設定を維持** — `openspec update` が、残存するグローバル `~/.codex/prompts` だけから Codex を検出した場合に、既存の `.agents` スキルツリーと所有者マーカーを上書きしなくなりました。Codex とベンダー中立の `agents` ターゲットは `.agents/skills` を共有していたため、`agents` ターゲットを使うプロジェクトでは、次の `update --force` で汎用スキルが 警告なしに Codex 固有の構文に書き換えられ、ターゲットが Codex に切り替わる可能性がありました。旧式アップグレード経路は、`openspec init` がすでに適用している共有スキルディレクトリの単一書き込み元規則に合わせ、既存の所有者を尊重します。この理由でアップグレードを省略する場合、置き換えファイルが書かれていないため、ツール固有のリポジトリ内旧式ファイル（例: `.codex/prompts/openspec-*.md`）も削除せず保持します。初回の本来の Codex アップグレード（まだ `.agents` ツリーがない場合）は影響を受けません。

- [#1521](https://github.com/ayumuwall/OpenSpec-J/pull/1521) [`c751b3d`](https://github.com/ayumuwall/OpenSpec-J/commit/c751b3da52a7f06d6662a8673feff4685566cdd4) [@clay-good](https://github.com/clay-good) に感謝します！ - ### バグ修正

  - **archive 時に名前のないシナリオを黙って削除しないよう修正** — `openspec validate` と `openspec archive` が、要件のすべてのレベル 4（空白に続く `####`）の子を、他で仕様を数える方法と同じくシナリオとして認識します。以前のシナリオ消失ガードは `#### Scenario:` と正確に書かれた見出しだけを認識していたため、別名の子（例: `#### Edge case`）を削除した `MODIFIED` 要件でも検証に通り、archive 時に警告なく永続的に削除されていました。両経路が一致したため、消失は作成時に検出されます。比較時にはシナリオ名を正規化し（任意の `Scenario:` 接頭辞と CommonMark の末尾 `#` を無視）、単なる再ラベル付けを削除と誤認しません。

- [#1610](https://github.com/ayumuwall/OpenSpec-J/pull/1610) [`17581c1`](https://github.com/ayumuwall/OpenSpec-J/commit/17581c11edf6b27ef18be7be1e4dcc06c81a3fff) [@clay-good](https://github.com/clay-good) に感謝します！ - ### バグ修正

  - `openspec init` が、Cursor、GitHub Copilot、Continue、Cline など IDE 常駐ツールを設定した場合だけ IDE の再起動を提案するようになりました。Claude Code、Codex、Gemini CLI などの CLI ツールは、ファイル作成直後からコマンドを使えるため、この案内を表示しません。

- [#1609](https://github.com/ayumuwall/OpenSpec-J/pull/1609) [`804427b`](https://github.com/ayumuwall/OpenSpec-J/commit/804427b6ff3f3b35b542365ba8b32e183fce3287) [@clay-good](https://github.com/clay-good) に感謝します！ - `--json` 使用時に初回実行のテレメトリー開示通知を表示しないようにしました。初回実行時にはこの通知が stdout に書き込まれ、`--json` の利用者を壊す可能性がありました。現在は最初の後続する非 JSON 実行まで遅延するため、`--json` 出力を有効に保ちながら開示も保証します。

## 1.8.0

### マイナー変更

- [#1303](https://github.com/ayumuwall/OpenSpec-J/pull/1303) [`1aa0f2a`](https://github.com/ayumuwall/OpenSpec-J/commit/1aa0f2abfc19f2487f5b8566e6eb3bf15f41c20a) [@solanab](https://github.com/solanab) に感謝します！ - ベンダー中立の `agents` ターゲットを追加しました。`openspec init --tools agents` は、AGENTS.md 対応アシスタントが読む共有の配置先 `.agents/skills/openspec-*/SKILL.md` へワークフロースキルをインストールします。スキル専用のためスラッシュコマンドは生成しません。`agents` が正式なターゲットとなったため、`--tools all` にも含まれ、これまで作られなかった `.agents/skills/` も作成されます。

- [#1274](https://github.com/ayumuwall/OpenSpec-J/pull/1274) [`7a4a745`](https://github.com/ayumuwall/OpenSpec-J/commit/7a4a745d803b698c34947eda6d73b5a24aebb58c) [@NicoAvanzDev](https://github.com/NicoAvanzDev) に感謝します！ - `openspec init` 実行時に GitHub Copilot coding agent のセットアップおよびカスタムエージェントファイルを生成し、`openspec update` で同期を維持します。

- [#1214](https://github.com/ayumuwall/OpenSpec-J/pull/1214) [`161f945`](https://github.com/ayumuwall/OpenSpec-J/commit/161f9454a372aab67c495d780928bba89c829f3e) [@showms](https://github.com/showms) に感謝します！ - MiniMax Code をグローバルなスキル専用ツールターゲットとして追加しました。

- [#1518](https://github.com/ayumuwall/OpenSpec-J/pull/1518) [`568e56c`](https://github.com/ayumuwall/OpenSpec-J/commit/568e56c67231dbe2447aca4f0e7995c05ada95a3) [@clay-good](https://github.com/clay-good) に感謝します！ - ### 新機能

  - **Atlassian Rovo Dev CLI** — `openspec init --tools rovodev` が Atlassian Rovo Dev CLI 向けの OpenSpec ワークフロースキルを `.rovodev` にインストールします。スキル専用のため、スラッシュコマンドは生成しません。

  ### バグ修正

  - **Codex スキルを共有の `.agents` ディレクトリへ配置** — `openspec init` と `openspec update` が、アシスタントが読む正規の場所 `.agents/skills/` に Codex スキルをインストールし、既存の `.codex` スキルディレクトリをその場で移行します。カスタマイズしたファイルは上書きせず保持します。
  - **`openspec status` で計画と実装を分離** — status が `isPlanningComplete`（スキップしていない計画成果物がすべて存在すること。スキップ済みは書かなくても充足扱い）を全体進捗と分けて報告するようになり、実装前の変更を完了と示唆しなくなりました。既存スクリプトとの互換性のため `isComplete` は別名として維持します。

- [#1517](https://github.com/ayumuwall/OpenSpec-J/pull/1517) [`73207a6`](https://github.com/ayumuwall/OpenSpec-J/commit/73207a6f2cd235729ac3fe3cb1e44152b8f63f12) [@clay-good](https://github.com/clay-good) に感謝します！ - GitHub Copilot のクラウド coding-agent ファイルをオプトインにしました。`github-copilot` ツールを選択しても GitHub Actions ワークフローを `.github/` に暗黙で書き込まなくなり、`openspec init` は最初に確認し（既定は No）、選択を `openspec/config.yaml`（`githubCopilot.cloudAgent`）へ記録します。非対話では `--copilot-cloud` / `--no-copilot-cloud` を使います。

  - `openspec update` は確認を行わず、オプトイン済みのプロジェクト（または生成済みクラウドファイルがある既存セットアップ）に対してのみクラウドファイルを更新します。
  - オプトアウト（`--no-copilot-cloud` または `cloudAgent: false`）では OpenSpec 管理のクラウドファイルを削除します。ユーザーがカスタマイズしたファイルは常に保持し、上書きも削除もしません。
  - `init` と `update` は、クラウドファイルを作成・スキップ・未変更のどれにしたかを報告します。独自の `copilot-setup-steps.yml` がある場合は、保持したことと OpenSpec のインストール手順を手動追加する必要があることを示します。

- [#1484](https://github.com/ayumuwall/OpenSpec-J/pull/1484) [`521ee33`](https://github.com/ayumuwall/OpenSpec-J/commit/521ee33e6ece269241b45e08017ee60f13fdef08) [@clay-good](https://github.com/clay-good) に感謝します！ - 変更がケイパビリティの最後の要件を削除する場合に、そのケイパビリティを廃止できます。`.openspec.yaml` に `retire_capabilities: true`（必須の `schema:` と併記）を宣言した変更は、REMOVED 項目が最後の要件を取り除く場合でもアーカイブできます。`openspec archive` は「仕様には少なくとも 1 つの要件が必要です」と中止せず、そのケイパビリティのメイン仕様を削除します。マーカーがない場合の動作は従来どおりで、メッセージが回避方法としてマーカーを示す点だけが異なります。実際に空の仕様を書けない場合だけ廃止し、すべてを archive 出力に表示し、呼び出し元のチェックアウトに仕様があれば貼り付け可能な `git checkout` を示します。`--no-validate` では廃止しません。archive は正規要件名が重複するメイン仕様も拒否します。廃止したケイパビリティを変更する進行中の変更は検証には通っても archive 時に拒否されるため、廃止と合わせて完了または作り直してください。

### パッチ変更

- [#1502](https://github.com/ayumuwall/OpenSpec-J/pull/1502) [`ece8660`](https://github.com/ayumuwall/OpenSpec-J/commit/ece8660d44bd19b86440376327752cda3d7b0717) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec validate` が通常モードでは英語の `SHALL`/`MUST` 規約をガイダンスとして扱うため、他言語で書かれた要件も検証できます。strict モードでは引き続きこの規約を強制します。

- [#1483](https://github.com/ayumuwall/OpenSpec-J/pull/1483) [`2b3d368`](https://github.com/ayumuwall/OpenSpec-J/commit/2b3d368539132be6311e55db58899abbf5306b81) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec archive` が確認できない場合に、必要なフラグを呼び出し元へ示すようにしました。stdin を閉じた AI エージェントやスクリプトでは、プロンプトが `@inquirer` のエラーで拒否され、以前は質問内容も必要なフラグも分からないまま archive が中止されていました（[#1479](https://github.com/ayumuwall/OpenSpec-J/issues/1479)）。各確認は必要な内容と、指定済みフラグを引き継ぐ貼り付け可能な再実行コマンドを示します。変更名なしの `openspec archive` も、何もアーカイブせず終了コード 0 になる代わりに、変更名を求めて終了コード 1 になります。パイプ入力、`--yes`、`--json`、Ctrl-C の動作は変わらず、CI・`OPEN_SPEC_INTERACTIVE=0`・`--no-interactive` でも案内を表示します。オンボーディングの archive 例には `--yes` を使用します。
- [#1486](https://github.com/ayumuwall/OpenSpec-J/pull/1486) [`427abf4`](https://github.com/ayumuwall/OpenSpec-J/commit/427abf40ac45a9a44f78eb74c81f53f9f4197ccf) [@clay-good](https://github.com/clay-good) に感謝します！ - タスク進捗でインデントしたサブタスクも数えるようにしました。以前は、両方のチェックボックスパーサーが列 0 のチェックボックスだけを扱っていたため、未完了のサブタスクを含む `tasks.md` でも `openspec list` と `openspec view` が `✓ Complete` と表示し、`openspec instructions apply` の一覧からも漏れ、未完了タスク警告なしでアーカイブされていました。

  進捗集計と apply のタスクリストは同じパーサーを共有し、`list`、`view`、`archive`、`apply` がどの行をタスクと扱うか一致します。テキストのないチェックボックスは apply リストに載りませんが進捗には数えます。共有パターンは置き換えた二つのパターンが一致した行をすべて含むため、タスク数は増えることはあっても減りません。チェックボックスはコードフェンス、HTML コメント、インデントブロック内も含め、現れる場所すべてで数えます。形式例のチェックリストも作業として数えられる場合は削除するか、archive に `--yes` を渡してください。
- [#1500](https://github.com/ayumuwall/OpenSpec-J/pull/1500) [`26bd1d4`](https://github.com/ayumuwall/OpenSpec-J/commit/26bd1d4e5c6c6ba75bd7d6136424019b2bf89ced) [@clay-good](https://github.com/clay-good) に感謝します！ - 生成済みワークフローを選択したストアに保ち、任意ワークフローのフォールバックを安全に処理し、同期した仕様を成功報告前に検証します。

- [#1490](https://github.com/ayumuwall/OpenSpec-J/pull/1490) [`45cca5d`](https://github.com/ayumuwall/OpenSpec-J/commit/45cca5db6137ed209117cc70510eb3e057fb981b) [@clay-good](https://github.com/clay-good) に感謝します！ - 変更をアーカイブすると要件の横に書かれた注記が消える場合、確認前に表示するようにしました。OpenSpec が新しい見出しと認識しない要件配下の内容（例: Markdown で許される 1〜3 個の空白でインデントした注記）は、要件を削除・変更すると静かに一緒に消えていました。`openspec archive` は再構築する仕様から実際に削除される内容と、保持するための移動先を示します。シナリオ内の `#` 行は注記と区別できないため、マージ自体は移動を行わず従来どおりです。

- [#1492](https://github.com/ayumuwall/OpenSpec-J/pull/1492) [`690a27e`](https://github.com/ayumuwall/OpenSpec-J/commit/690a27e649c4a3325daeb0f6667ebe0f82792179) [@mc856](https://github.com/mc856) に感謝します！ - `openspec init` と `openspec update` が、生成直後の CoStrict と Junie のコマンドファイルを削除しなくなりました。旧式クリーンアップの二つのパターンが現行アダプターの出力先も指していたためです。CoStrict では `.cospec/openspec/commands/` ディレクトリ全体を削除しており、ユーザーが残したファイルも含めて毎回消えていました。Junie では `.junie/commands/opsx-*.md` が現行出力まで列挙していました。設定移行の前にクリーンアップが実行されるため、`profile` がない設定では欠落したコマンドファイルをスキル専用として検出し、グローバル設定に永続化する問題もありました。

  CoStrict の対象は、旧 `opsx` 統合が作った 3 コマンド（`openspec-proposal.md`、`openspec-apply.md`、`openspec-archive.md`）に一致するファイルパターン `.cospec/openspec/commands/openspec-*.md` に変更しました。Junie のエントリーは削除しました。既存の OpenSpec バージョンはこの場所に旧式ファイルを作っていないためです。本当に旧式のファイルは引き続き検出・削除し、他ツールのパターンは現行出力と重複しないため変わりません。

- [#1501](https://github.com/ayumuwall/OpenSpec-J/pull/1501) [`0b20ae3`](https://github.com/ayumuwall/OpenSpec-J/commit/0b20ae3964283bdcb4e34ea7380770857f6a339c) [@clay-good](https://github.com/clay-good) に感謝します！ - propose ワークフローを計画に集中させ、変更を作る前に重要な曖昧さを解消し、実装を apply ワークフローへ引き渡します。

- [#1503](https://github.com/ayumuwall/OpenSpec-J/pull/1503) [`8a3850d`](https://github.com/ayumuwall/OpenSpec-J/commit/8a3850da735e241c14ad94935463f879b33f21a9) [@clay-good](https://github.com/clay-good) に感謝します！ - 探索から新しい変更を作る場合、生成される explore ガイダンスが、要求された成果物を書く前に `openspec new change` を実行するようエージェントへ指示します。これにより、手作業で不完全な変更ディレクトリを作るのではなく、必須の `.openspec.yaml` メタデータを保持します。ユーザーがキャプチャを承認した後は、別のワークフローコマンドを要求せず、explore が求められた成果物も作成します。

- [#1513](https://github.com/ayumuwall/OpenSpec-J/pull/1513) [`622c509`](https://github.com/ayumuwall/OpenSpec-J/commit/622c509a1349c3ad9c52cd1a4ee007bd47549204) [@FasterPHP](https://github.com/FasterPHP) に感謝します！ - グローバル設定の `telemetry.enabled` を反映します。`false` で匿名テレメトリーと `openspec update` のバージョン確認を無効にし、未設定ならテレメトリーを有効に保ちます。環境変数または CI によるオプトアウトが引き続き優先されます。

- [#1499](https://github.com/ayumuwall/OpenSpec-J/pull/1499) [`9cd845f`](https://github.com/ayumuwall/OpenSpec-J/commit/9cd845fc459b71486d9f2424c2e1f38e2ca8766e) [@clay-good](https://github.com/clay-good) に感謝します！ - リンクされたモノレポのワークフローを壊さず、生成ファイル、仕様、archive の移動、ローカル状態を意図したセキュリティ境界内に保ちます。

- [#1482](https://github.com/ayumuwall/OpenSpec-J/pull/1482) [`84ebc57`](https://github.com/ayumuwall/OpenSpec-J/commit/84ebc57cb3f0e91b93484484092fdc2f9fcf39e6) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec validate <change>` が、メイン仕様にまだあるシナリオを省いた MODIFIED 要件を報告するようになりました。archive ではすでに適用を拒否していた消失のため、archive 時ではなく作成時に変更を失敗させます。古い MODIFIED ブロックを含む変更は検証に失敗し、メッセージが戻すべきシナリオを示します。

## 1.7.0

- **[OpenSpec-J]** OpenSpec v1.7.0 の upstream 変更を取り込み、README・ドキュメント・スキーマ・OPSX ワークフロー・CLI の追加／変更された人間向け文言を日本語化
- **[OpenSpec-J]** 静的配布される `skills/` を日本語テンプレートから再生成し、scope の全対象ファイルを一件ずつ照合
- **[OpenSpec-J]** `skip_specs`、archive／sync のルール取得、CLI 自動アップグレード、Devin Desktop・ZCode など v1.7.0 の新しい案内・エラー・進捗表示を日本語化
- **[OpenSpec-J]** README の同期元バージョンを OpenSpec v1.7.0 に更新
### マイナー変更

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - CodeArts Agent のスキルをサポートしました。`openspec init --tools codeartsagent` でワークフロースキルをインストールできます。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - Hermes Agent を対応AIツールに追加しました。`openspec init --tools hermes` でワークフロースキルをインストールできます（Hermes はスキル専用で、スキルを直接呼び出します）。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - ZCode を対応AIツールに追加しました。`openspec init --tools zcode` でスキルと `/opsx:*` コマンドを生成できます。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - Codex はスキル専用になりました。ワークフローは `$openspec-*` スキルとしてインストールされ、従来管理していたカスタムプロンプトは廃止されます（既存のものは更新時に削除されます）。

- [#1062](https://github.com/Fission-AI/OpenSpec/pull/1062) [`eac2973`](https://github.com/Fission-AI/OpenSpec/commit/eac2973819037727b10214f70db2f54d82f2d891) [@showms](https://github.com/showms) に感謝します！ - apply と archive のワークフローに、現在のプロジェクトコンテキストと操作別ガイダンスを追加しました。プロジェクトでは `operations.apply.guidance` と `operations.archive.guidance` を設定できます。`openspec instructions apply` は apply の入力を返し、新しい読み取り専用の `openspec instructions archive` は選択したルートの archive 入力を返します。

  archive、bulk archive、sync の各スキルは、実行時に現在の archive 入力と `specs` アーティファクトルールを読み込むようになりました。必要な指示の取得に失敗した場合は書き込みや移動の前に停止し、インライン同期では specs ルールのスナップショットを再利用します。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - `npx skills add Fission-AI/OpenSpec` を利用できるよう、ワークフロースキルを静的な `skills/<name>/SKILL.md` ファイルとして公開しました。

- [#1399](https://github.com/Fission-AI/OpenSpec/pull/1399) [`27b22ab`](https://github.com/Fission-AI/OpenSpec/commit/27b22ab4cbf530fa00e17f0f6b75a44d56777542) [@clay-good](https://github.com/clay-good) に感謝します！ - 仕様レベルの振る舞いを変更しない作業（純粋なリファクタリング、ツール、文書）向けに、`skip_specs: true` 変更メタデータを追加しました。`openspec validate` はこのマーカーを宣言したデルタなしの変更を受け入れます（メタデータが共有変更メタデータスキーマで解析でき、読み込み可能なスキーマを指定している場合のみ有効）。マーカーとデルタ仕様が両方存在する場合はエラーになります。このような変更では、アーティファクトグラフが仕様ファイルを理由に `tasks` をブロックせず、`openspec status` は specs 段階を明示的にスキップ済みとして表示し、propose/specs のガイダンスはバリデーターと矛盾せずこのマーカーを案内します。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - シンボリックリンクされたスキーマディレクトリを解決し、シンボリックリンク経由で共有されたスキーマ（dotfilesリポジトリ由来など）も検出できるようにしました。

- [#1470](https://github.com/Fission-AI/OpenSpec/pull/1470) [`6295515`](https://github.com/Fission-AI/OpenSpec/commit/6295515d4da4f7c76eaed00b7f1926771eae92de) [@clay-good](https://github.com/clay-good) に感謝します！ - インストール済みCLIが公開版より古い場合、`openspec update` がCLIのアップグレードを提案するようになりました。指示ファイルはインストール済みCLIで生成されるため、古い環境では `✓ All 1 tool(s) up to date (v1.6.0)` と表示されても、新しいリリースで追加されたワークフローが書き込まれていませんでした。

  ```text
  新しい OpenSpec CLI を利用できます（v1.6.0 → v1.7.0）。
    実行元: /usr/local/lib/node_modules/@ayumuwall/openspec
  ? 今すぐ v1.7.0 にアップグレードしますか？ (Y/n)
  ```

  「はい」を選ぶとアップグレードし、新しいバージョンが応答することを確認してから update を再実行するため、同じコマンド内で新しいワークフローが導入されます。「いいえ」を選ぶと、OpenSpec のインストール方法に対応したコマンドを表示し、現在のバージョンで更新します。同意なしに環境が変更されることはありません。この提案は対話型ターミナルかつ `npm install -g` が有効な場合にのみ表示され、CI環境、または `OPENSPEC_NO_UPDATE_CHECK`、`DO_NOT_TRACK=1`、`OPENSPEC_TELEMETRY=0` が設定されている場合は確認を省略します。

  インストール方法ごとの動作とすべてのオプトアウトについては、[CLIリファレンス → `openspec update`](https://github.com/Fission-AI/OpenSpec/blob/main/docs/cli.md#openspec-update) を参照してください。

### パッチ変更

- [#1404](https://github.com/Fission-AI/OpenSpec/pull/1404) [`a84ae70`](https://github.com/Fission-AI/OpenSpec/commit/a84ae70e8c6ef6ffaab56599d6f91fa39873e63d) [@clay-good](https://github.com/clay-good) に感謝します！ - コマンドアダプターを持たないツール（Kimi Code、Mistral Vibe、Hermes、ForgeCode、CodeArts）向けに生成されるスキルが、生成されない `/opsx:*` コマンドを参照しないようになりました。スキル間参照、init の開始案内、プロファイル移行メッセージでは、各ツールの文書化されたスキル呼び出し（Kimi Codeは `/skill:openspec-*`、その他は `/openspec-*`）を使用します。スラッシュ形式を持たずスキルを呼び出せるCodexには、スキル名を示す構文非依存の案内を表示します。複数の呼び出し構文が混在する選択では、形式ごとにラベル付きの案内を表示するため、案内されたすべての指示を該当ツールで利用できます。選択したツールに `delivery: commands` で何も生成できない場合、他のツールにはコマンドやスキルが生成されていても、init はそのツール名を含む設定修正案を表示します。コミット済みの skills.sh 配布物も、スキル参照（この経路はスキルのみをインストールするため、既定では `/openspec-*` 形式）で再生成しました。

- [#1363](https://github.com/Fission-AI/OpenSpec/pull/1363) [`5199f41`](https://github.com/Fission-AI/OpenSpec/commit/5199f41a5d523b9212dd2854ec5e505d2f80e2e7) [@clay-good](https://github.com/clay-good) に感謝します！ - ### 機能

  - **マシン上のすべてのリポジトリに1つの既定ストア** — `openspec config set defaultStore <id>` で、マシン単位のフォールバックルートを設定できます。planning root の外で、`--store` フラグもプロジェクトの `store:` ポインターも指定せずに実行したコマンドは、そのストアへ解決されます。優先順位は最下位なので、`--store`、ローカルルート、プロジェクトポインターが引き続き優先されます。ルートバナーとJSONの `root` ブロックには固有の由来 `source: "global_default"` が表示され、マシン全体の既定値とリポジトリ固有のポインターを区別できます。古いIDを指定した場合は、`openspec config unset defaultStore` という修正案を含む基盤ストアのエラーとして扱われます。

- [#1435](https://github.com/Fission-AI/OpenSpec/pull/1435) [`6a5171e`](https://github.com/Fission-AI/OpenSpec/commit/6a5171e18630db4ed8e78c9edfaae4be532e2af6) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec new change` が `100-add-feature` や `00001-add-auth` のように数字で始まる名前を受け入れるようになりました。変更の並べ替えや階層化に利用できます。変更名にはストアIDや変更メタデータと同じkebab-case文法を使用し、先頭の数字を許可します。`archive` では、すでに日付で始まる名前を対応済みの慣例として扱っていました。大文字、空白、アンダースコア、先頭・末尾または連続するハイフンは引き続き拒否され、従来有効だった名前はすべて有効なままです。

- [#1425](https://github.com/Fission-AI/OpenSpec/pull/1425) [`040a869`](https://github.com/Fission-AI/OpenSpec/commit/040a86931f5398167137a483b2e8081aec13016e) [@clay-good](https://github.com/clay-good) に感謝します！ - 設定キーのガードを、ヘルパー経由ではなくリテラルで比較するようにしました。

  `setNestedValue` と `deleteNestedValue` は、`Set` 検索を行うヘルパーを介してプロトタイプへ到達するキー区間を拒否していました。この動作は正しいものの、静的解析が追跡できず、CodeQLはガードで保護された代入をプロトタイプ汚染として報告し続けていました。現在は同じ関数内で区間をリテラル比較し、書き込み前にパス全体を検査します。生成した40万件の入力を以前の実装と比較して確認しており、すべての入力で動作は変わりません。

- [#1431](https://github.com/Fission-AI/OpenSpec/pull/1431) [`6a4f0d7`](https://github.com/Fission-AI/OpenSpec/commit/6a4f0d7f3384486132cb9c516b635c23cadc1fa2) [@clay-good](https://github.com/clay-good) に感謝します！ - 新しい機能を導入するデルタ仕様を `## Purpose` から始められるようになり、`openspec archive` は `TBD - created by archiving change <name>. Update Purpose after archive.` というプレースホルダーではなく、その内容を作成するメイン仕様のPurposeとして使用します。`specs` アーティファクトの指示、例、デルタテンプレート、`openspec-sync-specs` スキルのすべてがPurposeの記述を作成者とエージェントに案内するため、CLIとエージェントによる同期で同じメイン仕様が生成されます。

  デルタに使用可能な `## Purpose` がない場合、archive はプレースホルダーを維持します。

  - コードフェンスやHTMLコメントの外側に `## Purpose` 見出しがない、または本文がコードフェンスかコメントだけの場合
  - 仕様自身のパーサーが読めない本文になる場合（セクションを切断する見出しや要件見出し、閉じられていないフェンス、HTMLコメントを含む場合）
  - 2つ目の場合、archive は理由も表示し、中止せずに完了します

  引き継いだPurposeが50文字未満の場合、`openspec validate --strict` では短すぎると報告されるため、内容を維持したまま警告します。既存のメイン仕様のPurposeは変更せず、デルタのPurposeを無視する場合はarchiveが警告します。

- [#1437](https://github.com/Fission-AI/OpenSpec/pull/1437) [`19d4171`](https://github.com/Fission-AI/OpenSpec/commit/19d41714c8b790488732687443713e406ef5aeef) [@clay-good](https://github.com/clay-good) に感謝します！ - REMOVEDデルタの要件がメイン仕様からすでに削除されている場合（syncスキルが案内する事前同期パターン）でも、`openspec archive` が中止しないようになりました。警告を表示し、削除を適用済みとして扱い、実際に適用した件数のみを報告します。`--json` モードでは、archive結果の新しい任意の `warnings` 配列に警告を含めます。ある仕様のすべての操作が同期済みなら、正規化差分でファイルを書き換えず、そのファイルをスキップします。同じ要件をRENAMEとREMOVEの両方で指定したデルタは、`validate` と `archive` の双方で明示的に拒否されます。2つの表記は大文字小文字と空白を無視して比較します。既存要件と大文字小文字や空白だけが異なるREMOVED見出しは、事前同期ではなく入力ミスとして引き続き中止します。さらに、archiveのデルタゲートがパーサーと同様にセクション見出しを大文字小文字を区別せず照合するよう修正しました。シンボリックリンクされた `specs/<capability>/spec.md` を検出し、`openspec show <change>` の不要な「scenarios」フラグ警告を削除しました。qwenとbob向け生成ファイルおよびinitの開始案内では、実際のハイフン区切りコマンド名（`/opsx-<id>`）を参照します。apply/update/onboardのガイダンスは、`/opsx:continue` や `/opsx:new` をインストールしないプロファイル向けにCLIの代替手段を案内します。

- [#1411](https://github.com/Fission-AI/OpenSpec/pull/1411) [`c439a4e`](https://github.com/Fission-AI/OpenSpec/commit/c439a4ee48ef02dcdae6ac8101b7d12924695e7e) [@clay-good](https://github.com/clay-good) に感謝します！ - デルタ仕様から実在しない要件が解析され、`openspec validate` が報告しない問題を `openspec archive` が警告していた不具合を修正しました。

  デルタセクション内にある `### Requirement:` ではない見出し（`### Documentation Requirements` のような区切り）が、シナリオのない要件として読み取られていました。`openspec archive` はシナリオ不足を警告し、`openspec show <change> --json` と `openspec change list` は余分なデルタとして数えていました。変更パーサーはデルタリーダーと同様にこれらの見出しを無視するようになり、不要な警告とJSON項目がなくなりました。メイン仕様の解析は変わりません。

  また、`openspec archive` は非ブロッキングの「Proposal warnings in proposal.md」ブロックで、デルタ仕様の要件レベルの問題を重複表示しなくなりました。以前は各問題が2回表示され、設計上名前だけを記述する `## REMOVED Requirements` の項目まで、正しい削除のたびにシナリオ不足と報告されていました。デルタ仕様の検証は実際の問題を引き続き報告してブロックし、proposalレベルの警告も変わりません。

- [#1394](https://github.com/Fission-AI/OpenSpec/pull/1394) [`b474f81`](https://github.com/Fission-AI/OpenSpec/commit/b474f81cb4bebbeff0e447fd78c34a613ebd02fa) [@clay-good](https://github.com/clay-good) に感謝します！ - ### バグ修正

  - **Archiveと仕様同期の競合、および未反映同期の誤報を解消** — 生成された `openspec-archive-change` スキル（および対応する `opsx:archive` コマンド）は、仕様同期をバックグラウンドタスクへ渡した直後に変更フォルダーを移動していました。そのため実行中の同期からデルタ仕様が移動され、変更はアーカイブ済みでも `openspec/specs/` が更新されず、概要には `Specs: ✓ Synced` と表示される場合がありました。同期をインラインで実行し、デルタ仕様を持つすべての機能について、ADDEDが存在する、MODIFIEDが適用されている、REMOVEDが消えている、RENAMEDが新しい名前にあり古い名前にはない、という確認を終えてからarchiveを続行します。同期に失敗した場合や機能が一致しない場合は、成功と報告せずarchiveを停止して差分を示します。何も移動されないため、修正して再試行できます。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - 別のバージョンを実行する可能性がある `npx` の呼び出しではなく、インストール済みCLIでプロファイル変更を適用するようにしました。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - デルタ仕様とメイン仕様のパーサーがUTF-8 BOMを除去するようになり、WindowsのエディターやPowerShellのリダイレクトで保存したファイルが「No delta sections found」で失敗しなくなりました。

- [#1398](https://github.com/Fission-AI/OpenSpec/pull/1398) [`97d441a`](https://github.com/Fission-AI/OpenSpec/commit/97d441a8ee2738d3008709e61acfc91925c7ae3a) [@clay-good](https://github.com/clay-good) に感謝します！ - ### バグ修正

  - **「Cancel」を選ぶと一括アーカイブが停止** — 生成された `openspec-bulk-archive-change` スキル（および対応する `opsx:bulk-archive` コマンド）は確認プロンプトに「Cancel」を表示していましたが、その場合の動作をエージェントへ指示していなかったため、次の手順ですべての選択済み変更をアーカイブしていました。現在は回答の意図に応じて分岐します。「Cancel」は何もアーカイブせず停止し、アーカイブの選択肢は処理を続行します（準備済みのみの選択肢では、状態表が `Ready` または `Ready*` と示す変更だけをアーカイブ）。その他の回答ではアーカイブせず再質問します。単一変更のarchiveスキルではすでに同様にCancelを処理しており、一括版も動作を揃えました。

- [#1375](https://github.com/Fission-AI/OpenSpec/pull/1375) [`52a8bce`](https://github.com/Fission-AI/OpenSpec/commit/52a8bce1fd2bc98c51fa35cf0cfa05e799eb4404) [@clay-good](https://github.com/clay-good) に感謝します！ - `--change` が、ディスク上に存在する任意の変更名（`2026-07-04-voice-copilot-v1` のように日付で始まる名前など）を受け入れるようになり、`list`、`validate`、`archive` の解決方法と一致しました。検索時はパス区切り、`..`、隠し項目などの安全でない名前を引き続き拒否し、新しい変更の作成時にはkebab-caseの命名規則を適用します。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec new change` は200文字を超える名前に対して、生のENAMETOOLONGファイルシステムエラーではなく検証メッセージを表示して拒否するようになりました。

- [#1447](https://github.com/Fission-AI/OpenSpec/pull/1447) [`fb19699`](https://github.com/Fission-AI/OpenSpec/commit/fb196995dad017074415a638824eb546f3321cbc) [@hsusul](https://github.com/hsusul) に感謝します！ - 生成されるツールコマンドファイルが、すべての対応ツールで有効なYAML frontmatterを持つようになりました。コマンド名は `OPSX: Explore` の形式ですが、アダプターが出力していた引用符なしの `name: OPSX: Explore` は有効なYAMLとして解析できません。厳密なパーサーはファイル全体を拒否し、コマンドを読み込めませんでした。また、複数のアダプターが独自にエスケープ処理を再実装し、一部は説明を未加工のまま埋め込んでいました。

  エスケープ処理を1か所（`escapeYamlValue` / `formatTagsArray`）に集約し、すべてのアダプターが使用するようにしました。frontmatterの文字列値は常に二重引用符で囲まれるため、`true`、`null`、`123` などが真偽値、null、数値として読み戻されることも防ぎます。`allowed-tools` や `invokable` など文字列以外のフィールドは変わりません。アップグレード後の最初の `openspec update` では、生成済みコマンドファイルのfrontmatter行が書き換えられます。

  archiveワークフローのガイダンスにも2点の修正を加えました。一括archiveはデルタごとの対象・対象外という判断を実行時まで引き継ぎ、実装が見つからないデルタを同期せず `sync skipped` と報告します。また、両方のarchiveワークフローが変更ディレクトリを移動する前にメイン仕様を検証します。

- [#1471](https://github.com/Fission-AI/OpenSpec/pull/1471) [`9a937cb`](https://github.com/Fission-AI/OpenSpec/commit/9a937cb9b36fb1040bdbde3bab3fa3903944ef10) [@clay-good](https://github.com/clay-good) に感謝します！ - 各ツールが実際に登録する名前でスラッシュコマンドを参照するようにしました。コマンド本文、生成された `SKILL.md` の相互参照、`init` / `update` / 移行の案内はすべて `/opsx:<id>` を案内していましたが、コマンドアダプターを持つ28ツールのうち、この名前を登録するのはファイルを `opsx/` ディレクトリに置く7ツールだけです。残りの21ツールは `.../opsx-<id>.md` を書き出し、ファイル名がコマンド名になります。そのためCursor、GitHub Copilot、Windsurf、Kilo Codeなどでは、コマンドパレットに存在しないコマンドの入力を案内されていました。生成された単一のCursorファイルでも、frontmatterでは自身を `/opsx-apply` と名乗りながら、本文では `/opsx:apply` の実行を案内していました。現在は手動管理のツール一覧ではなく、各アダプターが書き込むコマンドファイルからコマンドの_名前_を導出するため、新しいアダプターでも不整合が生じません。コマンドを囲む_形式_はアダプターのメタデータです。Amazon Qは `@` で呼び出すプロンプトライブラリへファイルを読み込むため、登録されないスラッシュコマンドではなく、コマンド本文、スキル、オンボーディング案内で `@opsx-<id>` を使用します。コマンドファイルを生成しないCodexでは、従来 `/opsx:*` を案内していたすべての箇所で、CLIが実際に受け付ける `$openspec-<skill>` を使用します。これは保留中の `adapterless-skill-references` ノートに記載された構文非依存の案内を置き換えます。コマンドのファイル名とパスは変わらず、Claude Codeの出力はバイト単位で同一です。

- [#1364](https://github.com/Fission-AI/OpenSpec/pull/1364) [`f58b445`](https://github.com/Fission-AI/OpenSpec/commit/f58b4456925b6331f3e5902a1c57905afe7edbf5) [@clay-good](https://github.com/clay-good) に感謝します！ - 対話シェルとログインシェルが異なるfish（およびその他のユーザー）で、`openspec completion install` が誤ったシェルを検出する問題を修正しました。現在は `$SHELL` へフォールバックする前に親プロセスを参照するため、fishからコマンドを実行するとbashではなくfishの補完をインストールします。

- [#1377](https://github.com/Fission-AI/OpenSpec/pull/1377) [`285dfd7`](https://github.com/Fission-AI/OpenSpec/commit/285dfd7d764752b2a1e7e8cc843d613421e62652) [@clay-good](https://github.com/clay-good) に感謝します！ - ### バグ修正

  - 別のスキーマに属する設定の `rules:` キーが `Unknown artifact ID` と報告されなくなりました。グローバルルールマップは、利用可能なすべてのスキーマに含まれるアーティファクトIDの和集合で検証されるため、複数スキーマを使うプロジェクトでコマンド実行のたびに不要な警告が表示されなくなります（[#1322](https://github.com/Fission-AI/OpenSpec/issues/1322)）。

- [#1401](https://github.com/Fission-AI/OpenSpec/pull/1401) [`b33b15d`](https://github.com/Fission-AI/OpenSpec/commit/b33b15d98ae929624c991632c7382ebc234d4ca7) [@clay-good](https://github.com/clay-good) に感謝します！ - `design.md` がproposalを繰り返さないようにしました。既定の `spec-driven` スキーマでは、動機と範囲がすでに `proposal.md` にあることを示さずに、designの指示で「背景、現状、制約、関係者」と「この設計が実現すること、対象外とすること」を求めていました。そのためエージェントは、設計固有の価値であるアプローチ、代替案、トレードオフを追加せず、proposalのWhyとWhat Changesを繰り返していました。指示とdesignテンプレートで境界（proposalは理由と変更内容、designは実現方法）を明示し、内容を繰り返さず該当文書を参照するよう案内します（[#1382](https://github.com/Fission-AI/OpenSpec/issues/1382)）。

- [#1167](https://github.com/Fission-AI/OpenSpec/pull/1167) [`1637856`](https://github.com/Fission-AI/OpenSpec/commit/1637856c423f2e84457652d1ab58885fe9744fb2) [@mehdishahdoost](https://github.com/mehdishahdoost) に感謝します！ - **WindsurfはDevin Desktopになりました。** Windsurfは2026年6月2日にブランド名を変更し、設定ディレクトリも移動しました。`.devin/` が読み書き用の推奨場所で、`.windsurf/` はDevin Localエージェントがまったく読み取らない、従来互換の読み取り専用フォールバックです。OpenSpecは1つの製品に2つのIDを持たせず、この名称変更へ追従します。ツールIDは `devin` で、`.devin/workflows/opsx-<id>.md` と `.devin/skills/openspec-*/SKILL.md` へ書き込み、どちらのディレクトリからも検出します。

  - `--tools windsurf` は引き続き解決されるため、既存のセットアップスクリプトも動作し、現在は `.devin/` を設定します。
  - OpenSpecファイルがまだ `.windsurf/` にある場合、`openspec update` が名称変更を説明し、移動を提案します。`--force` と非対話実行では移動し、拒否した場合はすべてのファイルを元の場所に残します。移動するのはOpenSpecが生成したファイル（各スキルの `SKILL.md` と `opsx-*` という名前のコマンド）だけです。手書きのCascadeワークフロー、`SKILL.md` と同じ場所に置いた参照ファイル、編集済みコマンドファイル、`.devin/rules/` はすべて元の場所に残ります。
  - Devinスキルと開始案内は `/opsx-*` ワークフローではなく `/openspec-*` スキルを参照します。ワークフローを読むのはDevin Desktopだけですが、`/openspec-*` 形式は両方のエージェントで利用できるためです。ワークフロー本文では、Devinがワークフローファイルに登録する名前 `/opsx-<id>` を引き続き使用します。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - ストアのチェックアウトがupstreamの参照より遅れている場合、`openspec doctor` が通知するようになりました。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - archiveのシナリオ差異検査で同名項目の個数を考慮するようにしました。同じ名前のシナリオが2つあるうち1つだけを維持するMODIFIEDブロックでも、もう一方を暗黙に削除しなくなります。

- [#1408](https://github.com/Fission-AI/OpenSpec/pull/1408) [`378d468`](https://github.com/Fission-AI/OpenSpec/commit/378d468ad348dc1e973ed30c5cfa458fb77c9de3) [@clay-good](https://github.com/clay-good) に感謝します！ - Exploreがセッション開始時に `openspec/config.yaml`（または `config.yml`）からプロジェクトのコンテキストとルールを読み取るようになり、アーティファクト作成ワークフローが受け取るものと同じ技術スタックや規約を考慮して推論します。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec feedback` は、ghが存在しない場合や未認証の場合だけでなく、Issue無効、ネットワーク、レート制限などghのあらゆる失敗時に、整形済みテキストと入力済みの投稿URLを表示します。

- [#1396](https://github.com/Fission-AI/OpenSpec/pull/1396) [`60f720c`](https://github.com/Fission-AI/OpenSpec/commit/60f720c43acd94de7645ac8629c614ede4682b6a) [@clay-good](https://github.com/clay-good) に感謝します！ - リポジトリに `feedback` ラベルが定義されていない場合に `openspec feedback` が失敗する問題を修正しました。エラー終了してフィードバックを破棄せず、ラベルなしで再試行し、ラベルが適用されなかったことを通知します。

- [#1151](https://github.com/Fission-AI/OpenSpec/pull/1151) [`18cbf5d`](https://github.com/Fission-AI/OpenSpec/commit/18cbf5d32ffe1bff4fff692e24568c605cf1e0fa) [@javigomez](https://github.com/javigomez) に感謝します！ - ### 修正

  - デルタ仕様の解析時に、コードフェンス内にあるMarkdown構造（要件見出し、デルタセクション、シナリオ、REMOVED/RENAMED項目）を無視するようにしました。以前はフェンス内の `### Requirement:` の例が実在する要件として解析され、不要な `validate` エラーや誤った `archive` 出力につながる可能性がありました。コードフェンスの検出をMarkdownパーサー間で共有し、`validate` と `archive` の動作を統一しました。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - archiveのシナリオ差異検査が、validateと同様にコードフェンス内の `#### Scenario:` 行を無視するようになりました。フェンス内の例を理由にarchiveを誤って中止せず、フェンス内の名前が実際に削除されたシナリオを隠すこともありません。

- [#1316](https://github.com/Fission-AI/OpenSpec/pull/1316) [`9b70481`](https://github.com/Fission-AI/OpenSpec/commit/9b70481df727ab9f7a00dd0118e4e09373a36fb9) [@mc856](https://github.com/mc856) に感謝します！ - ### バグ修正

  - **`archive` が2つ目の日付接頭辞を重ねないよう修正** — 一般的な命名規則である `YYYY-MM-DD-` で始まる変更をarchiveする場合、今日の日付を追加せず名前を維持します。以前は `openspec archive 2026-07-04-voice-copilot-v1 --yes` により `2026-07-06-2026-07-04-voice-copilot-v1` が生成され、後日実行すると変更が行われていない日付の下にフォルダーが並んでいました。`2026-07-feature` のような部分的な日付を含め、完全な日付接頭辞がない名前には従来どおり日付を付けます。命名処理は冪等になりました。

- [#1374](https://github.com/Fission-AI/OpenSpec/pull/1374) [`da3907b`](https://github.com/Fission-AI/OpenSpec/commit/da3907b8a9170711c8b7f63e18352e8577cf7df5) [@clay-good](https://github.com/clay-good) に感謝します！ - fix(completion): PowerShell補完スクリプトを再び解析・読込可能に修正

  生成された `OpenSpecCompletion.ps1` には、空の `switch ($positionalIndex) { }` ブロックが18個含まれていました。これは、すべての位置引数が `path` 型のコマンドで出力されていました（PowerShellはパスを標準で補完するため、case句は生成されません）。case句のないswitchはPowerShellの解析エラー（「Missing condition in switch statement clause」）になり、PowerShellは実行前にファイル全体を解析するため、スクリプトが読み込まれず補完も登録されませんでした。位置引数の補完が1つも生成されない場合、ジェネレーターは位置インデックスのブロック全体を省略するようになり、解析エラーが18件から0件になってタブ補完が機能します。

- [#1388](https://github.com/Fission-AI/OpenSpec/pull/1388) [`9b5d2cd`](https://github.com/Fission-AI/OpenSpec/commit/9b5d2cdd0c1aa4b1b49da4f95c6cec8d7d38b155) [@mc856](https://github.com/mc856) に感謝します！ - ### バグ修正

  - **archiveワークフローテンプレートが2つ目の日付接頭辞を付けるよう案内しないよう修正** — `openspec-archive-change` と `openspec-bulk-archive-change` のスキル／コマンドテンプレート（およびオンボーディング手順のarchive済みパス例）が、`openspec archive` の規則と一致しました。名前がすでに `YYYY-MM-DD-` で始まる変更は元の名前でarchiveし、その他の名前には従来どおり現在の日付を付けます。以前はCLIの動作にかかわらず、`2026-07-04-voice-copilot-v1` という変更にワークフロー指示を適用したエージェントが `archive/2026-07-07-2026-07-04-voice-copilot-v1` を生成していました。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - Geminiのコマンドファイルが説明とプロンプト内のTOMLで特殊な意味を持つ文字（引用符、バックスラッシュ、制御文字）をエスケープするようになり、それらを含むテンプレート値から無効な `.toml` ファイルが生成されなくなりました。

- [#1464](https://github.com/Fission-AI/OpenSpec/pull/1464) [`5bcf057`](https://github.com/Fission-AI/OpenSpec/commit/5bcf05766a70ec0163c3e700a3029b1c1da895d8) [@clay-good](https://github.com/clay-good) に感謝します！ - ワークフローのスキルとコマンドが、Claude Code専用のAskUserQuestionツールを使用するようエージェントへ指示しなくなりました。同じテンプレートはすべての対応ツール向けに生成されるため、このツールを持たないOpenCode、Factory Droid、Codexなどのエージェントはエラーになるか、指示で停止していました。ガイダンスは実行環境に依存せず、単にユーザーへ質問するよう案内します。

- [#1403](https://github.com/Fission-AI/OpenSpec/pull/1403) [`2d6c447`](https://github.com/Fission-AI/OpenSpec/commit/2d6c447100c51fb1e5f65c6f6a35ce02a3196a10) [@clay-good](https://github.com/clay-good) に感謝します！ - ### バグ修正

  - **proposeとfast-forwardスキルからClaude専用のTodoWriteツール名を削除** — 生成された `openspec-propose` と `openspec-ff-change` スキル（および `/opsx:propose` / `/opsx:ff` コマンド）は、Claude Codeにしかない「**TodoWriteツールを使用する**」という指示をすべてのエージェントへ表示していました。Codex、Cursor、Gemini、Copilotなどの対応ツールにはこのツールがなく、エージェントがエラーになるか、ツールを探して停止していました。現在は「進捗管理にTODOリストを使用する」という実行環境に依存しない指示になり、Claude Codeを含むすべての環境で利用できます。

- [#1415](https://github.com/Fission-AI/OpenSpec/pull/1415) [`e2f748c`](https://github.com/Fission-AI/OpenSpec/commit/e2f748c64f05efaeac720f83c71fb6f1b6f6e18d) [@clay-good](https://github.com/clay-good) に感謝します！ - プロトタイプチェーンへ到達する設定キーパスを拒否し、同梱する `yaml` 依存関係を更新しました。

  `openspec config set --allow-unknown __proto__.polluted <value>` は成功と報告し、その後のプロセスで `Object.prototype` へ値を代入していました。`--allow-unknown` は既知キーの検査だけを緩和するためのものですが、すべてのキー検査を省略していたため、`__proto__`、`constructor`、`prototype` の区間がネスト書き込みヘルパーへ到達していました。現在は `--allow-unknown` の有無にかかわらず `config set` がこれらの区間を拒否し、`setNestedValue` / `deleteNestedValue` も呼び出し元にかかわらず拒否します。`featureFlags.myFlag` のような通常のキーは従来どおり動作します。

  `yaml` ランタイム依存関係を2.8.2から2.9.0へ更新し、深くネストされた入力で発生するスタックオーバーフローの修正（2.8.3で修正されたGHSA／アドバイザリ）を取り込みました。

- [#1376](https://github.com/Fission-AI/OpenSpec/pull/1376) [`7958924`](https://github.com/Fission-AI/OpenSpec/commit/7958924e95654af981437951e967983385da8001) [@clay-good](https://github.com/clay-good) に感謝します！ - ### バグ修正

  - **事前同期後のarchive** — 変更の仕様がarchive前にメイン仕様へ同期済みの場合（`sync` ワークフローの事前同期パターン）でも、`openspec archive` が `ADDED failed … already exists` で失敗しなくなりました。ADDED要件と同じ内容の要件が対象仕様にすでに存在する場合は、適用を何もしない操作として扱います。同名でも内容が異なる要件は実際の競合として引き続きarchiveを中止します（[#1332](https://github.com/Fission-AI/OpenSpec/issues/1332)）。

- [#1386](https://github.com/Fission-AI/OpenSpec/pull/1386) [`b419e96`](https://github.com/Fission-AI/OpenSpec/commit/b419e965bbf413cc658bbac37325ebc147b1c869) [@mc856](https://github.com/mc856) に感謝します！ - ### バグ修正

  - **事前同期後のarchive（RENAMED）** — 変更の名前変更がarchive前にメイン仕様へ同期済みの場合（`sync` ワークフローの事前同期パターン）でも、`openspec archive` が `RENAMED failed … source not found` で失敗しなくなりました。RENAMED要件の元見出しがなく、変更先の見出しが仕様に存在する場合は、名前変更を何もしない操作として扱います。元と変更先が両方ない場合は実際のエラーとして引き続きarchiveを中止し、報告件数には実際に適用した名前変更だけを含めます。

- [#1462](https://github.com/Fission-AI/OpenSpec/pull/1462) [`ebf66c7`](https://github.com/Fission-AI/OpenSpec/commit/ebf66c7ee1df3f7465d7f480753f952483133a73) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec init` が視覚効果を減らす設定を尊重するようになりました。OSで視覚効果の削減が有効な場合（macOSの「視差効果を減らす」、GNOMEのアニメーション無効）、`OPENSPEC_NO_ANIMATION` が設定されている場合、または新しい `--no-animation` フラグを指定した場合は、ウェルカムアニメーションを省略して静的なウェルカム画面を表示します。

- [#1405](https://github.com/Fission-AI/OpenSpec/pull/1405) [`5dfef4b`](https://github.com/Fission-AI/OpenSpec/commit/5dfef4b00c233fbe78f40488bd4ff98f4204684c) [@clay-good](https://github.com/clay-good) に感謝します！ - ### バグ修正

  - **カスタムスキーマの指示がハードコードされたspec-drivenパターンで上書きされないよう修正** — `openspec-continue-change` のスキル／コマンドにはproposal.md、specs、design.md、tasks.md向けの1行の「一般的なアーティファクトパターン」が埋め込まれていたため、カスタムスキーマが馴染みのあるアーティファクト名を再利用すると、エージェントはスキーマの `instruction` フィールドではなく近道の説明に従っていました。現在のテンプレートでは `instruction` フィールドが正式なガイダンスであることを明示し、`propose`、`continue`、`ff` ワークフローのアーティファクト作成手順とガイドラインの両方で、指示が特定のスキルへ作成を委任している場合はそのスキルを呼び出し、その後アーティファクトの存在を確認するよう案内します（[#777](https://github.com/Fission-AI/OpenSpec/issues/777)を修正）。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - Kimi CLIからKimi Codeへの名称変更へ追従し、新しいインストールパスと既存 `.kimi` 設定の自動移行に対応しました。

- [#1415](https://github.com/Fission-AI/OpenSpec/pull/1415) [`e2f748c`](https://github.com/Fission-AI/OpenSpec/commit/e2f748c64f05efaeac720f83c71fb6f1b6f6e18d) [@clay-good](https://github.com/clay-good) に感謝します！ - タイトルが空白で埋められている場合でも、仕様見出しを線形時間で解析するようにしました。

  参照インデックスの構築では、最初のPurpose行を正規表現で読み取っていましたが、空白が大量にある見出しでは二次関数的なバックトラックが発生していました。1万文字のpaddingに60ミリ秒を要し、10万文字では約6秒かかる見込みでした。見出しの走査を手動実装の線形処理へ変更しました。CommonMarkの終了シーケンス（`## Purpose ##`）、7個のハッシュがある行、ハッシュ後に空白がない見出しを含む、生成した30万3千件の入力を以前の実装と比較しており、動作は変わりません。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - archive名やタイムスタンプなどCLIの日付のみの値に、UTCではなくローカル日付を使用するようにしました。夜遅くにarchiveしても翌日の日付になりません。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - カスタムプロファイルに中核ワークフローが不足している場合、`openspec update` が不完全なインストールを暗黙に生成せず警告するようになりました。

- [#1428](https://github.com/Fission-AI/OpenSpec/pull/1428) [`81d5109`](https://github.com/Fission-AI/OpenSpec/commit/81d5109b86f16537deb99f84a772a83235dc9e09) [@taltas](https://github.com/taltas) に感謝します！ - 現在のRoo Code製品への参照を、コミュニティ後継のZoo Codeへ更新しました。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - 内容がメイン仕様とすでに一致するMODIFIEDデルタを、archiveが何もしない操作として扱うようになりました。完全に事前同期済みの変更では、ファイルを書き換えて変更したと報告せず、「Specs already in sync」と表示します。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - 複数選択プロンプトをラジオボタンのアイコンではなく、`[x]` / `[ ]` のチェックボックス記号で表示するようにしました。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - `specs/<area>/<capability>/spec.md` のようにネストされた仕様パスを再帰的に検出し、parse、apply、archiveで一貫して扱うようにしました。

- [#1410](https://github.com/Fission-AI/OpenSpec/pull/1410) [`b3b05e1`](https://github.com/Fission-AI/OpenSpec/commit/b3b05e1abeb312caefd57e60be799aeb466c1d0e) [@clay-good](https://github.com/clay-good) に感謝します！ - 実際に利用可能になるオンボーディングコマンドだけを案内するようにしました。`openspec init` のウェルカム画面と `openspec update` の「Getting started」概要では、既定の `core` プロファイルが生成しない `/opsx:new` と `/opsx:continue` を掲載し、存在しないコマンドをユーザーへ案内していました。現在は両方とも、インストール済みワークフローのコマンドを表示します。Codexやスキル専用配布のツールなど、コマンドファイルを受け取らないツールでは、`init` と `update` の完了案内もコマンドではなくスキル名（`/openspec-propose`）を示します。

- [#1412](https://github.com/Fission-AI/OpenSpec/pull/1412) [`1dc670d`](https://github.com/Fission-AI/OpenSpec/commit/1dc670deea741b8313b8a22fb975741f84677b3f) [@clay-good](https://github.com/clay-good) に感謝します！ - ### 修正

  - **`/opsx:propose` と `/opsx:ff` が仕様未作成のまま変更を完了しないよう修正。** ワークフローは `proposal` / `design` / `tasks` だけを列挙し、apply段階の `tasks` アーティファクトを停止条件としていました。しかし `status` は対応ファイルが存在すると即座にアーティファクトを `done` とするため、早い段階で `tasks.md` を書くと、`specs/<capability>/spec.md` が未作成でもループが完了していました（仕様駆動ツールで仕様のない変更ができる状態）。現在のループは、1回の `status` 呼び出しから、すべてのapply依存関係と、それらが推移的に `requires` するものを含む完全な必須集合を導出します。不足する各アーティファクトを作成し、そのアーティファクト自身の `instruction` フィールドが条件付きと示す場合にだけスキップします（[#1260](https://github.com/Fission-AI/OpenSpec/issues/1260)、[#788](https://github.com/Fission-AI/OpenSpec/issues/788)）。

  ### 変更

  - **`openspec status --json` が各アーティファクトの `requires` エッジを報告。** `artifacts` 配列の各項目には、直接依存するIDの `requires` 配列が含まれます。`done` を含むすべての状態で存在するため、エージェントは `status` だけから推移的な必須集合を計算できます。追加のみの後方互換な変更で、既存フィールドは変わりません。

- [#1191](https://github.com/Fission-AI/OpenSpec/pull/1191) [`7704702`](https://github.com/Fission-AI/OpenSpec/commit/7704702d61fa71e4f553c21a06bdf8e4ee803b4a) [@mc856](https://github.com/mc856) に感謝します！ - Qwen Code向けに、廃止されたTOML形式ではなくMarkdownコマンドを生成するようにしました。Qwen CodeはYAML frontmatter付きのMarkdownカスタムコマンドを推奨しています。古い `.qwen/commands/opsx-*.toml` ファイルは、更新時に従来のアーティファクトとして削除されます。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - 同期済みのRENAMEDデルタでも、元要件の大文字小文字または空白だけが異なる表記が残っている場合は中止するようになりました。REMOVEDデルタと同じ入力ミス防止処理です。

- [#1368](https://github.com/Fission-AI/OpenSpec/pull/1368) [`de78c31`](https://github.com/Fission-AI/OpenSpec/commit/de78c31ffd885a0558ae55d332f74d5485dc01c0) [@clay-good](https://github.com/clay-good) に感謝します！ - ### 修正

  - **再生成したアーティファクトへ手動編集を反映** — continue、propose、fast-forwardワークフロー（および `openspec instructions` の依存関係ブロック）は、会話中に以前確認した版を信用せず、次のアーティファクトを作成する前に依存アーティファクトをディスクから読み直すようエージェントへ案内します。以前は `spec.md` を編集して `design.md` / `tasks.md` を削除し再生成すると、編集前の古い内容に基づくアーティファクトが暗黙に生成される場合がありました。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - proposalのガイダンスは、作業を妨げる未解決の質問をdesign.mdへ先送りせず、ユーザーと解決するようになりました。

- [#1392](https://github.com/Fission-AI/OpenSpec/pull/1392) [`a13abea`](https://github.com/Fission-AI/OpenSpec/commit/a13abeac47d419462b0193dbf9423dd466ffe6c7) [@clay-good](https://github.com/clay-good) に感謝します！ - ### 修正

  - 変更の `specs/` 直下に書かれたデルタ仕様が暗黙に無視されないようにしました。`validate` は `specs/spec.md` を受け入れてデルタを数えていましたが、apply/archiveのマージは機能フォルダー（`specs/<capability>/spec.md`）だけを読み取るため、要件が `openspec/specs/` へ反映されないまま検証を通過し、archiveされる可能性がありました。現在の `validate` はマージ経路と同じ検出規則を使用し、誤った場所にあるファイルを修正案付きで報告します。`archive` も完了せずブロックします。

- [#1465](https://github.com/Fission-AI/OpenSpec/pull/1465) [`f917b8b`](https://github.com/Fission-AI/OpenSpec/commit/f917b8be5e1100189ef62320ba9322763053640e) [@clay-good](https://github.com/clay-good) に感謝します！ - アーティファクトをアルファベット順ではなく、スキーマの宣言順に並べるようにしました。

  `specs` と `design` はどちらも `proposal` だけを必要とするため、同時に準備完了になります。以前は同順位をアルファベット順で決め、`design` が先になっていました。`openspec status` はdesignをspecsより上に表示し、`nextSteps` は仕様が存在しない段階で `design.md` の作成を推奨しており、spec-drivenスキーマに記載された `proposal → specs → design → tasks` の順序と矛盾していました。

  同順位ではスキーマのアーティファクト宣言順に従うため、`openspec status`、`status --json`、`nextSteps`、`blocked by:` の一覧、アーティファクトの `unlocks` が一致します。依存関係のエッジは変わらず、新たにブロックされるものもなく、`design.md` は任意のままです。変更されたのは、同時に準備完了となるアーティファクトの順序だけです。カスタムスキーマでも同じことを保証します。依存順序が最優先ですが、2つのアーティファクトが同時に準備完了になる場合は `artifacts:` リストの順序でCLIの推奨を決めるため、意図した順序でなければリストを並べ替えてください。

- [#1446](https://github.com/Fission-AI/OpenSpec/pull/1446) [`5348da9`](https://github.com/Fission-AI/OpenSpec/commit/5348da930c4038ffd5b5a521702b71315dcd0019) [@showms](https://github.com/showms) に感謝します！ - ### バグ修正

  - `openspec schema init --force` が未知のアーティファクトIDを拒否した場合、既存のプロジェクトローカルスキーマを維持します。強制置換は、アーティファクト検証に成功してから開始するようになりました。

- [#1433](https://github.com/Fission-AI/OpenSpec/pull/1433) [`26f009d`](https://github.com/Fission-AI/OpenSpec/commit/26f009d940f311b99db7f310816bb166a99fb3ef) [@clay-good](https://github.com/clay-good) に感謝します！ - 変更の検索に `proposal.md` が不要になりました。`openspec show`、`openspec change list/show/validate`、シェル補完は、`openspec list`、`status`、`instructions`、`validate` と同様にディレクトリから変更を解決します。

  以前は `.openspec.yaml` だけを作成する `openspec new change` の変更が、proposalを書くまで `openspec show` で `Unknown item` と報告され、補完や `openspec change list` にも表示されませんでした。proposalアーティファクトを持たないスキーマの変更は常に解決不能でした。現在の `openspec change list` は `openspec list` と同じ集合を報告し、proposalが未作成でもタスク数を維持し、`(unable to read)` ではなく `(no proposal.md yet)` と表示します。そのような変更を表示すると、proposalが未作成であることと `openspec status --change <name>` の利用を案内します。

- [#1468](https://github.com/Fission-AI/OpenSpec/pull/1468) [`fc886af`](https://github.com/Fission-AI/OpenSpec/commit/fc886af7f93068482bbf2c66fd1eb76b40c6a22f) [@clay-good](https://github.com/clay-good) に感謝します！ - continue、update、verify、sync、archiveの各ワークフロースキルが、applyと同じ方法で変更を選択するようになりました。指定された名前を使用し、会話のコンテキストから推測し、アクティブな変更が1つだけなら自動選択し、実際に曖昧な場合だけ選択を求めます。以前は常に質問する（「推測または自動選択しない」）よう指示されていたため、アクティブな変更が1つだけでも、回答が1つしかない質問で停止していました。選択時には常に「Using change: <name>」と変更方法を案内します。一括archiveは引き続き必ず選択を求めます。

- [#1194](https://github.com/Fission-AI/OpenSpec/pull/1194) [`b7c85c7`](https://github.com/Fission-AI/OpenSpec/commit/b7c85c741ca56748a4ae095b573fe4550c5c977f) [@mc856](https://github.com/mc856) に感謝します！ - スキル専用配布で `/opsx:*` コマンド参照が出力される問題を修正しました。`delivery: 'skills'` を設定した場合、init、update、ワークスペースのスキル設定で生成されるSKILL.mdは、生成されないコマンドではなく、対応するスキル（例: `/openspec-apply-change`）を参照します。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - specsの指示にconcepts文書の仕様内容ガイダンスを含め、生成される仕様が要件／シナリオ形式に従うようにしました。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - 静的なウェルカム画面（視覚効果の削減、`--no-animation`、幅の狭いターミナル）が、Enterキーを見えないツール選択へ送信せず、案内どおりEnter入力を待つようになりました。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - syncとarchiveワークフローが、リポジトリ内の `openspec/specs` を仮定せず、ストアを考慮したルートからメイン仕様を解決するようになりました。

- [#1402](https://github.com/Fission-AI/OpenSpec/pull/1402) [`0da5f98`](https://github.com/Fission-AI/OpenSpec/commit/0da5f98e147543a44379e32295e2e9798d775d83) [@clay-good](https://github.com/clay-good) に感謝します！ - エージェントが `openspec/specs/` にデルタ操作見出し（`## ADDED/MODIFIED Requirements`）を残さないよう、sync-specsスキルにメイン仕様の形式を示しました。この見出しを含むマージ済みメイン仕様は、`openspec view` で要件数0として解析されます（[#1120](https://github.com/Fission-AI/OpenSpec/issues/1120)）。

- [#1476](https://github.com/Fission-AI/OpenSpec/pull/1476) [`8731290`](https://github.com/Fission-AI/OpenSpec/commit/87312900f532c6c13ea556d4badaff2efdfa9602) [@clay-good](https://github.com/clay-good) に感謝します！ - テレメトリが `posthog-node` に依存しなくなりました。単一の利用イベントは、同じエンドポイントへ標準のfetchで送信します。OpenSpecのインストール時に、公開頻度の高い `posthog-node` / `@posthog/core` / `@posthog/types` の依存ツリーを取得しなくなりました。このツリーはpnpmの `minimumReleaseAge` のようなサプライチェーンの公開後経過期間ポリシーで、下流のインストールを失敗させていました（[#1390](https://github.com/Fission-AI/OpenSpec/issues/1390)）。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - 古いCLIの検査でインストール方法の判定を強化しました。単に `volta` という名前のディレクトリがあるだけではアップグレード案内を変更せず、Windowsのnpm所有権検査ではnpmが実際に書き込む `openspec.cmd` shimとも照合します。また、レジストリがhttpsから暗号化されていないhttpへリダイレクトした場合は追従しません。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - 古いCLIの検査で制限時間を超えた場合、リダイレクトされたレジストリ接続のソケットを開いたままにせず切断するようになりました。

- [#1442](https://github.com/Fission-AI/OpenSpec/pull/1442) [`10fa39b`](https://github.com/Fission-AI/OpenSpec/commit/10fa39b1c3a3e88c02ae7d3053864c03a793ff47) [@hsusul](https://github.com/hsusul) に感謝します！ - `openspec update` が、スキルなしでコマンドファイルだけを設定したツール（配布方法 `commands`）も更新するようになりました。以前は生成バージョンをスキルファイルからしか読み取らなかったため、このようなツールは永久に「up to date」と報告され、CLIをアップグレードしてもコマンドファイルが再生成されませんでした。コマンドファイルにはバージョン情報がないため、OpenSpecは現在生成する内容と比較します。選択を解除したワークフローが残したコマンドファイルの削除も含みます。CRLF改行とUTF-8 BOMは差異ではなくチェックアウト時の差とみなすため、Windowsのcloneで不要な更新を報告しません。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - `delivery: commands` を指定した `openspec update` が、スキル専用ツールのスキルを暗黙に削除せず、initと同じ設定修正案を表示するようになりました。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - `openspec validate` は、読み取れないspecs/ディレクトリを「no deltas found」と誤診せず、本来の読み取りエラーとして報告します。

- [#1455](https://github.com/Fission-AI/OpenSpec/pull/1455) [`6b3623a`](https://github.com/Fission-AI/OpenSpec/commit/6b3623a39e96f49995d38d642738b31f68e92039) [@c4patino](https://github.com/c4patino) に感謝します！ - `openspec view` が常に現在のディレクトリを読むのではなく、設定されたOpenSpecルートを解決し、関連コマンドと同様に `--store <id>` を受け付けるようになりました。`openspec/config.yaml` が外部ストアを指すプロジェクトでは、`openspec list` が同じストアを正しく読む一方、ダッシュボードには仕様0件、要件0件と表示されていました。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - Windowsでウェルカム画面の後に最初のキー入力を破棄せず、維持するようになりました。

- [#1475](https://github.com/Fission-AI/OpenSpec/pull/1475) [`17af60c`](https://github.com/Fission-AI/OpenSpec/commit/17af60c66e4c049e3986fdbafcdc16b202cda59f) [@clay-good](https://github.com/clay-good) に感謝します！ - zsh補完のインストールが `$ZSH` と `$ZSH_CUSTOM` を尊重するようになり、独自の場所にあるOh My Zsh環境でも、シェルが実際に読み込む場所へ補完を配置します。

## 1.6.0

- **[OpenSpec-J]** OpenSpec v1.5.0 / v1.6.0 の upstream 変更を取り込み
- **[OpenSpec-J]** Stores・worksets・`/opsx:update`・Oh My Pi / Trae 対応を含む新規ドキュメント、CLI 文言、OPSX テンプレートを日本語化
- **[OpenSpec-J]** 翻訳棚卸し: v1.0.0 以降に変更された `src/**/*.ts` のユーザー向け文言を再点検
- **[OpenSpec-J]** 翻訳棚卸し: README と docs の対話例・AI 出力例・コードコメントに残っていた英語文言を日本語化
- **[OpenSpec-J]** README の同期元バージョンを OpenSpec v1.6.0 に更新

### マイナー変更

- [#1090](https://github.com/Fission-AI/OpenSpec/pull/1090) [`3f0ca3f`](https://github.com/Fission-AI/OpenSpec/commit/3f0ca3f6ce6f2ec41260c5cbe7954b7e46adcf43) [@jjxyxsjr](https://github.com/jjxyxsjr) に感謝します。

### 新機能

- **TRAE のコマンドアダプター** — Trae IDE でカスタムスラッシュコマンド用の `.trae/commands/opsx-<id>.md` ファイルを生成できるようになりました。

- [#1340](https://github.com/Fission-AI/OpenSpec/pull/1340) [`1552731`](https://github.com/Fission-AI/OpenSpec/commit/15527310f9be13cc9a4035ea01b93ba85873d956) [@TabishB](https://github.com/TabishB) に感謝します。

### 新機能

- **Oh My Pi に対応** — Oh My Pi を自動検出し、所定の `.omp` ディレクトリ構成に合わせて専用の OPSX コマンドとスキルを生成します。
- **既存の計画を更新** — `/opsx:update` で既存の変更計画を修正し、関連するアーティファクトの内容をそろえられます。実装には引き続き `/opsx:apply` を使います。

### バグ修正

- **新規ストアの登録** — 変更、仕様、アーカイブ用の空ディレクトリをまだコミットしていなくても、作成したばかりのストアを登録して使えます。
- **アーカイブ時のシナリオ消失を防止** — 古い `MODIFIED` 要件を適用した際に、以前のアーカイブで追加したシナリオが警告なしに削除される問題を修正しました。

### パッチ変更

- [#1300](https://github.com/Fission-AI/OpenSpec/pull/1300) [`a5bfeda`](https://github.com/Fission-AI/OpenSpec/commit/a5bfedafc8b3d914fe01d05eb36ad9ad3fbe35a2) [@clay-good](https://github.com/clay-good) に感謝します。

### 新機能

- **生成したスキルとコマンドで OpenSpec CLI の実行を事前承認** — 全ツールの `SKILL.md` と Claude Code のすべての `/opsx:*` スラッシュコマンドに、フロントマターとして `allowed-tools: Bash(openspec:*)` を追加しました。Agent Skills 標準に対応するエージェントは、毎回承認を求めずに `openspec` コマンドを実行できます。このフィールドに対応していないツールは無視します。`allowed-tools` が事前承認するのは `openspec` CLI だけです。ほかのツールの使用は制限されず、通常の権限設定が適用されます。

- [#1311](https://github.com/Fission-AI/OpenSpec/pull/1311) [`5956a8e`](https://github.com/Fission-AI/OpenSpec/commit/5956a8e872f41a8f690922b5c9b6927970252b2a) [@danilopopeye](https://github.com/danilopopeye) に感謝します。

### バグ修正

- **通常表示でもアーカイブの中止を終了コードで通知** — `openspec archive <change> -y` など、`--json` を指定しない場合も、仕様差分の検証、仕様の再構築、再構築後の検証のいずれかに失敗すると、`--json` 指定時と同じく `process.exitCode = 1` を設定します。以前は「検証に失敗しました」や「中止しました。ファイルは変更されませんでした。」と表示しても終了コードが 0 で、スクリプトや CI が成功と判定していました。`archive` の終了コードの扱いを `apply` の指示取得時とそろえました（#1250）。

- [#1280](https://github.com/Fission-AI/OpenSpec/pull/1280) [`a325305`](https://github.com/Fission-AI/OpenSpec/commit/a3253051ea1934fd0d76620addb855dfce801742) [@clay-good](https://github.com/clay-good) に感謝します。

### バグ修正

- **`validate` と `status` で変更の検出方法を統一** — `openspec validate <change>`、`--all`、`--changes`、対話形式の選択画面でも、`status` や `instructions` と同様に、ディレクトリがあれば変更として認識します。`proposal.md` がまだない作成途中の変更も、`Unknown item` とせず検証し、不備があれば 0 以外の終了コードを返します。仕様差分は `specs/<area>/<capability>/spec.md` のような階層も再帰的に検索します（#1182）。
- **サブディレクトリの `tasks.md` も進捗に反映** — `openspec view`、`list`、`archive` の未完了タスクの確認で、`status` と同じくタスクを管理するアーティファクトの `generates` に指定した glob パターンから対象ファイルを特定します。階層が深い場所のタスクも正しく集計され、未完了のままアーカイブされることがなくなりました（#1202）。
- **本仕様でも SHALL / MUST を本文に書くよう案内** — 要件の `### Requirement:` 見出しだけに規範キーワードがある場合、仕様差分と同じく、キーワードを本文に移すよう一度だけ案内します（#1156）。

- [#1281](https://github.com/Fission-AI/OpenSpec/pull/1281) [`9a0dfb5`](https://github.com/Fission-AI/OpenSpec/commit/9a0dfb5cd136b423c9f13c0b29ec3ea69761b4e6) [@clay-good](https://github.com/clay-good) に感謝します。

### バグ修正

- **要件の読み取り精度を改善** — `validate <change>`、`validate <spec>`、`archive` で、コードフェンス、メタデータ、複数行の本文を考慮する共通の処理を使うようにしました。これにより、仕様差分と本仕様の間で次の読み取り結果が一致します。残る違いは変更の設計書に記載しています。

  - 本文の 2 行目以降にある `SHALL` や `MUST` も検出します（#361）。
  - 説明文の前にあるメタデータ行（`**ID**:`、`**Priority**:`）は、仕様差分と同様に本仕様でも読み飛ばします（#418）。ただし、要件全体がメタデータ形式の 1 行（例：`**Constraint**: The system MUST ...`）で書かれている場合は、その行を本文として残します。
  - 説明文の前にあるコードブロックを要件の本文として扱わなくなりました（#312）。
  - `validate <change>` でも `validate <spec>` と同様に、コードブロックの例に含まれる `#### Scenario:` をシナリオ数に含めません。
  - すべての読み取り処理で、`SHALL` と `MUST` は独立した単語として検出します。本仕様でも仕様差分でも、本文がなければ見出しのタイトルを使います。

JSON 出力や仕様差分の説明などには、要件の本文全体が表示されます。アーカイブ時の仕様の再構築には、引き続き元の `### Requirement:` ブロックをそのまま使うため、保存される仕様の内容は変わりません。

- **仕様差分の見出しの形式が異なる場合に通知** — `## ADDED` や `## MODIFIED Requirements` の中に、`### Requirement:` 形式以外のレベル 3 の見出し（例：区切りとして挿入した `### Documentation Requirements`）があると、`validate <change>` が INFO を表示します。これまでは通知せずに読み飛ばしていました。`--strict` を指定しても、この通知は `valid` の判定に影響しません（#498）。

## 1.5.0

### マイナー変更

- [#1267](https://github.com/Fission-AI/OpenSpec/pull/1267) [`96f6cac`](https://github.com/Fission-AI/OpenSpec/commit/96f6cacb206c65bee30066f6a1f4e9b855a0d783) [@TabishB](https://github.com/TabishB) に感謝します。

### 新機能

- **ストア（初期ベータ版）** — 仕様と変更をより簡単に整理できるよう、ワークスペースとイニシアチブに代わる仕組みとしてストアを導入しました。開発の初期段階のため、機能に不十分な点があり、今後のリリースでは互換性を損なう変更が入る可能性があります。

### バグ修正

- **設定の解析** — JSON のオブジェクトや配列に含まれる設定値を正しく解析できるようになりました。

### パッチ変更

- [#1240](https://github.com/Fission-AI/OpenSpec/pull/1240) [`cbf386b`](https://github.com/Fission-AI/OpenSpec/commit/cbf386bd6888f103f8ff7d59b3eab98ce5b57998) [@zied-jlassi](https://github.com/zied-jlassi) に感謝します。生成する YAML フロントマターで復帰文字をエスケープするようアダプターを修正しました。

`escapeYamlValue` は `\r` を引用符が必要な文字として検出しても、エスケープしていませんでした。そのため、CRLF で書かれたコマンドの説明などでは、二重引用符で囲んだ値の中に復帰文字が残り、YAML の改行処理で値が意図せず変わることがありました。復帰文字を `\r` にエスケープするよう修正しました。従来は 5 つのアダプター（bob、claude、cursor、pi、windsurf）に同じ処理がありましたが、`command-generation/yaml.ts` に集約し、1 か所の修正で動作を統一できるようにしました。

## 1.4.1

- **[OpenSpec-J]** v1.4.1 追従のため、beta workspace のローカル表示状態を `.openspec-workspace/view.yaml` に移す upstream 変更を取り込み
- **[OpenSpec-J]** README / CLI リファレンス / workspace beta ガイド / context store・initiative 関連コマンド / workspace planning スキーマの v1.4.1 追加文言を日本語化
- **[OpenSpec-J]** README の同期元バージョンを OpenSpec v1.4.1 に更新

### パッチ変更

- [#1165](https://github.com/Fission-AI/OpenSpec/pull/1165) [`0a01146`](https://github.com/Fission-AI/OpenSpec/commit/0a01146c181a3af8dbf645547bcbe20c0d48d615) [@TabishB](https://github.com/TabishB) ありがとう！ - beta workspace の表示状態を `.openspec-workspace/view.yaml` へ移動しました。トップレベルの `openspec update` が workspace update に振り分けられないようにし、外部ルートの `workspace.yaml` を無視することで Dagster プロジェクトも通常どおり更新できるようにしました。

## 1.4.0

### マイナー変更

- [#1003](https://github.com/Fission-AI/OpenSpec/pull/1003) [`342ed43`](https://github.com/Fission-AI/OpenSpec/commit/342ed43e694abba65a3ea275f94ba3b77df85da3) [@Miss-you](https://github.com/Miss-you) ありがとう！ - ### 新機能

  - **Kimi CLI サポート** — OpenSpec は `.kimi/skills/` を使い、Kimi CLI を skills-only の対応ツールとして初期化できるようになりました。

  ### その他

  - Kimi 専用ドキュメントと init のテスト範囲を追加し、スキルベースの `/skill:openspec-*` 利用に合わせました。

- [#1154](https://github.com/Fission-AI/OpenSpec/pull/1154) [`aa16080`](https://github.com/Fission-AI/OpenSpec/commit/aa16080d16b70f7b26cebd465334b2e16c0e7a43) [@TabishB](https://github.com/TabishB) ありがとう！ - ### 新機能

  - **Mistral Vibe サポート** — OpenSpec は `.vibe/skills/` を使い、Mistral Vibe を skills-only の対応ツールとして初期化できるようになりました。

  ### バグ修正

  - **大文字小文字を区別しない requirement 見出し** — Requirement 見出しを大文字小文字に関係なく解析するようになり、見出しの表記ゆれで仕様の解析に失敗しなくなりました。
  - **oh-my-zsh での zsh 補完** — shell 補完のセットアップを修正し、oh-my-zsh の `compinit` 環境でもタブ補完が正しくインストールされるようになりました。

  ### その他

  - **わかりやすい検証ヒント** — requirement の見出しだけに SHALL/MUST が含まれる場合、`openspec validate` は汎用エラーではなく、キーワードを requirement 本文行へ移すよう案内するようになりました。

- [#1030](https://github.com/Fission-AI/OpenSpec/pull/1030) [`485c97e`](https://github.com/Fission-AI/OpenSpec/commit/485c97e97d766e35dd16c02370baee2044abc4f4) [@TabishB](https://github.com/TabishB) ありがとう！ - ### 新機能

  - sync ワークフローをデフォルトの core profile に含めました。新規インストールでは `/opsx:sync` のスキルとコマンドがデフォルトで生成されます。

### パッチ変更

- [#1111](https://github.com/Fission-AI/OpenSpec/pull/1111) [`7fdb177`](https://github.com/Fission-AI/OpenSpec/commit/7fdb1771585b1688597d73dde5a8bc906084d0de) [@TabishB](https://github.com/TabishB) ありがとう！ - ### 修正

  - Windows の短いパスやシンボリックリンクの別名が正規の workspace ルートへ解決される場合でも、workspace planning の検出を維持するようにしました。

## 1.3.1

- **[OpenSpec-J]** v1.3.1 追従のため、アーティファクトパスの正規化、glob を使った生成先の解決、メイン仕様内で見落とされる要件の検出、`--json` 指定時の進捗表示抑止、テレメトリ送信失敗時のエラー抑止に関する変更を取り込み
- **[OpenSpec-J]** README / CLI リファレンス / ワークフローテンプレート / パーサー・検証メッセージの v1.3.1 追加文言を日本語化
- **[OpenSpec-J]** 翻訳棚卸しとして、`archive` / `bulk-archive` / `onboard` / `verify` ワークフローテンプレートに残っていた英語の出力例を日本語化
- **[OpenSpec-J]** `skill-templates-parity` のハッシュを再計算し、テンプレート更新後の期待値へ更新
- **[OpenSpec-J]** `pnpm build` と `pnpm test` を実施し、`69 files / 1402 tests` の全テスト成功を確認

### パッチ変更

- [#995](https://github.com/Fission-AI/OpenSpec/pull/995) [`d1f3861`](https://github.com/Fission-AI/OpenSpec/commit/d1f3861d9ec694cc924b042b5da01963dcf93137) [@TabishB](https://github.com/TabishB) ありがとう！ - ### バグ修正

  - **アーティファクトパスの正規化** — ワークフローで扱うアーティファクトのパスを `realpath` で実体解決するようになりました。シンボリックリンクや、大文字小文字を区別しないファイルシステムでも、apply / archive 時にパス不一致が起きにくくなります。
  - **glob を使った生成先の解決** — glob パターンを含むアーティファクト生成先を、適用指示の中で実在するファイルパスの一覧として解決できるようになりました。glob を使わない生成先は、ファイルパスとして存在することを確認します。
  - **メイン仕様内で見落とされる要件の検出** — コードブロック内の例や、`## Requirements` セクション外に置かれた要件など、検証・一覧表示・アーカイブ処理から見えなくなる要件を検出できるようになりました。
  - **`--json` 出力の安定化** — `--json` 指定時は進捗表示を出さないようになりました。標準出力と標準エラーをまとめて読む AI エージェントでも、JSON を安定して解析できます。
  - **制限されたネットワーク環境でのテレメトリ抑止** — PostHog への送信が失敗しても CLI の実行を妨げないよう、1 秒でタイムアウトし、再試行とリモート設定取得を無効化しました。`PostHogFetchNetworkError` が利用者に表示されにくくなります。テレメトリのオプトアウト方法は README、インストールガイド、CLI リファレンスの目立つ位置に記載されます。

## 1.3.0-2

- **[OpenSpec-J]** v1.3.0 追従時に反映漏れがあった本家側の書式変更を取り込み（`explore.ts` の ASCII 図と表の余白調整、`onboard.ts` のコマンド表の列幅調整、`docs/workflows.md` の「（拡張モード）」見出しと `/opsx:propose` 行の追加）
- **[OpenSpec-J]** v1.2.0 以前から残っていた英語メッセージを日本語化（`init.ts` の `Invalid profile` / `OpenSpec configured` / `Detected tool directories` / `Removed: ...`、`migration.ts` の移行完了ログ、`config.ts` のグローバル設定警告、`powershell-installer.ts` の各種警告文）
- **[OpenSpec-J]** `skill-templates-parity` のハッシュを再計算し、`config profile` と `init` のテスト期待値を日本語文言に更新
- **[OpenSpec-J]** `OPENSPEC_TELEMETRY=0 pnpm test` を実施し、`68 files / 1365 tests` の全テスト成功を確認


## 1.3.0-1

- **[OpenSpec-J]** v1.3.0 に `config` / `onboard` 関連の日本語化漏れがありました。ご不便をおかけして申し訳ありません。
- **[OpenSpec-J]** `openspec config` の一覧表示と `config profile` の対話画面に残っていた英語文言を日本語化
- **[OpenSpec-J]** `onboard` テンプレートのコマンド表と完了時の案内に残っていた英語文言を日本語化
- **[OpenSpec-J]** テスト並列実行時の衝突を避けるため、一部テストの一時ディレクトリをユニーク化
- **[OpenSpec-J]** `OPENSPEC_TELEMETRY=0 pnpm test` を実施し、`68 files / 1365 tests` の全テスト成功を確認

## 1.3.0

- **[OpenSpec-J]** v1.3.0 追従のため、README / CLI / OPSX ドキュメントで案内する基本的な進め方を `/opsx:propose` 中心に更新
- **[OpenSpec-J]** Bob / Junie / Lingma / ForgeCode の追加に合わせて、ツール一覧・初期化ヘルプ・コマンド生成関連の文言を日本語化
- **[OpenSpec-J]** `OpenCode` のコマンド出力先変更（`.opencode/command/` → `.opencode/commands/`）に追従し、説明文と生成先を更新
- **[OpenSpec-J]** `pi` 向けのコマンド参照変換、GitHub Copilot の自動検出改善、シェル補完を明示的に実行した場合だけインストールする方式への変更に追従
- **[OpenSpec-J]** `bulk-archive` / `onboard` テンプレートの更新に合わせて `skill-templates-parity` のハッシュを再計算

### マイナー変更

- [#952](https://github.com/Fission-AI/OpenSpec/pull/952) [`cce787e`](https://github.com/Fission-AI/OpenSpec/commit/cce787ec4083da2b27781f6786f5ce0002909a7b) [@TabishB](https://github.com/TabishB) ありがとう！ - ### 新機能

  - **Junie 対応** — JetBrains Junie 向けの設定ファイルとコマンド生成を追加
  - **Lingma IDE 対応** — Lingma IDE 向けの設定を追加
  - **ForgeCode 対応** — ForgeCode をサポート対象ツールに追加
  - **IBM Bob 対応** — IBM Bob コーディングアシスタントをサポート対象に追加

  ### バグ修正

  - **シェル補完のインストール方式変更** — 補完は明示的に実行した場合だけインストールするよう変更し、PowerShell で文字化けする問題を修正
  - **GitHub Copilot の自動検出** — 空の `.github/` ディレクトリだけで GitHub Copilot を誤検出しないよう修正
  - **pi.dev 向けコマンド生成** — コマンド参照の変換とテンプレート引数の受け渡しを修正

### パッチ変更

- [#760](https://github.com/Fission-AI/OpenSpec/pull/760) [`61eb999`](https://github.com/Fission-AI/OpenSpec/commit/61eb999f7c6c0fc98d2e7f3678756fce6a3f4378) [@fsilvaortiz](https://github.com/fsilvaortiz) ありがとう！ - **OpenCode 連携** が公式ディレクトリ規約に合わせて `.opencode/commands/`（複数形）を使うよう修正 (#748)

- [#759](https://github.com/Fission-AI/OpenSpec/pull/759) [`afdca0d`](https://github.com/Fission-AI/OpenSpec/commit/afdca0d5dab1aa109cfd8848b2512333ccad60c3) [@fsilvaortiz](https://github.com/fsilvaortiz) ありがとう！ - `openspec status` が変更ゼロ件のとき、エラー終了せず正常に終了するよう修正 (#714)

## 1.2.0

- **[OpenSpec-J]** v1.2.0 追従のため、全スキルテンプレート（`propose` を含む）・ドキュメント・CLI メッセージを日本語化
- **[OpenSpec-J]** README の同期元バージョンを更新
- **[OpenSpec-J]** `skill-templates.ts` が `workflows/` 配下へ分割されたため、日本語訳を各ファイルへ移植（`propose` は新規翻訳）
- **[OpenSpec-J]** `SKILL_NAMES` / `COMMAND_IDS` に `openspec-propose` を追加（文字列置換ではなくコード変更）
- **[OpenSpec-J]** `searchable-multi-select` のキー操作変更（Tab → Enter / Space）に合わせて、ヒント文とテスト期待値を更新
- **[OpenSpec-J]** `skill-templates-parity` テストでハッシュを検証するようになったため、日本語化後のハッシュ値を再計算して更新

### マイナー変更

- [#747](https://github.com/Fission-AI/OpenSpec/pull/747) [`1e94443`](https://github.com/Fission-AI/OpenSpec/commit/1e94443a3551b228eecbc89e95d96d3b9600a192) [@TabishB](https://github.com/TabishB) ありがとう！ - ### 新機能

  - **プロファイル機能** — `core`（4つの基本ワークフロー）または `custom`（任意の組み合わせを選択）プロファイルで、インストールするスキルを制御できます。新しい `openspec config profile` コマンドでプロファイルを管理します。
  - **`propose` ワークフロー** — 設計・仕様・タスクを含む変更提案を、1回のリクエストでまとめて作成できるようになりました。`new` と `ff` を別々に実行する必要がなくなります。
  - **AI ツール自動検出** — `openspec init` がプロジェクト内の既存ツールディレクトリ（`.claude/`、`.cursor/` など）をスキャンし、検出したツールをあらかじめ選択します。
  - **Pi (pi.dev) 対応** — Pi コーディングエージェントを、プロンプトとスキル生成に対応したサポート対象ツールへ追加
  - **Kiro 対応** — AWS Kiro IDE を、プロンプトとスキル生成に対応したサポート対象ツールへ追加
  - **同期時に非選択ワークフローを削除** — `openspec update` が選択されていないワークフローのコマンドファイルとスキルディレクトリを削除し、プロジェクト内に不要な生成物が残りにくくなりました
  - **設定のずれを警告** — `openspec config list` が、グローバル設定と現在のプロジェクト設定にずれがある場合に警告を表示

  ### バグ修正

  - 新しく初期化したプロジェクトで `onboard` の事前確認が「初期化されていません」という誤ったエラーを表示する問題を修正
  - `archive` ワークフローが同期中に途中で停止する問題を修正（同期完了後に正しく再開するよう改善）
  - `onboard` のシェルコマンドに Windows PowerShell 向けの代替手順を追加

## 1.1.1

- **[OpenSpec-J]** v1.1.1 追従のため、OpenCode 向けコマンド参照の変換と、`update` / `init` の日本語コメント・リンクを反映
- **[OpenSpec-J]** README の同期元バージョンを更新
- **[OpenSpec-J]** 過去の取り消しにより、本家に含まれる Nix flake の改善（`package.json` を参照した動的バージョン指定、fileset に基づく `src` 対象範囲、`update-flake.sh` の運用改善）が未反映だったため修正しました。ご迷惑をおかけし申し訳ありません。

### パッチ変更

- [#627](https://github.com/Fission-AI/OpenSpec/pull/627) [`afb73cf`](https://github.com/Fission-AI/OpenSpec/commit/afb73cf9ec59c6f8b26d0c538c0218c203ba3c56) [@TabishB](https://github.com/TabishB) ありがとう！ - ### バグ修正

  - **OpenCode のコマンド参照** — 生成ファイル内のコマンド参照が `/opsx:` ではなく `/opsx-` のハイフン形式を使うようになり、OpenCode で正しく動作するように修正

## 1.1.0

- **[OpenSpec-J]** v1.1.0 追従のため、OPSX ドキュメント・ツール一覧・テンプレート・コマンド生成の文言を日本語化し、Codex / Windsurf の新しいパス仕様に合わせて説明を更新
- **[OpenSpec-J]** README の同期元バージョンを更新

### マイナー変更

- [#625](https://github.com/Fission-AI/OpenSpec/pull/625) [`53081fb`](https://github.com/Fission-AI/OpenSpec/commit/53081fb2a26ec66d2950ae0474b9a56cbc5b5a76) [@TabishB](https://github.com/TabishB) ありがとう！ - ### バグ修正

  - **Codex のグローバルパス対応** — Codex 連携がグローバルパスを正しく解決し、プロジェクト外から実行した際にワークフローファイル生成が失敗する問題を修正 (#622)
  - **別デバイス間または制限付きパスでのアーカイブ** — `rename` が `EPERM` / `EXDEV` で失敗した場合は `copy` + `remove` にフォールバックし、ネットワークドライブや外部ドライブでの失敗を修正 (#605)
  - **ワークフロー完了メッセージの改善** — 次に実行できるスラッシュコマンドのヒントを表示 (#603)
  - **Windsurf のワークフローファイルパス** — `commands` ではなく `workflows` を使うよう修正 (#610)

### パッチ変更

- [#550](https://github.com/Fission-AI/OpenSpec/pull/550) [`86d2e04`](https://github.com/Fission-AI/OpenSpec/commit/86d2e04cae76a999dbd1b4571f52fa720036be0c) [@jerome-benoit](https://github.com/jerome-benoit) ありがとう！ - ### 改善

  - **Nix flake の保守性向上** — `package.json` から動的にバージョンを読み取り、同期作業を軽減
  - **Nix ビルドの最適化** — `node_modules` とアーティファクトを除外し、ビルド時間を短縮
  - **`update-flake.sh` の改善** — ハッシュが既に正しい場合は再ビルドをスキップ

  ### その他

  - Nix CI 用アクションを最新版へ更新（nix-installer v21、magic-nix-cache v13）

## 1.0.2

- **[OpenSpec-J]** v1.0.2 の OPSX 体験を日本語で追えるようにするため、ドキュメント・CLI メッセージとテンプレートを日本語化（会話例・コードブロック含む）
- **[OpenSpec-J]** README に Codex 利用時の注釈（`openspec init` が生成するプロンプトファイルの扱い）を追記
- **[OpenSpec-J]** 新規オンボーディングスキルの追加に伴い構造を更新（**文字列翻訳だけでは新規スキルが検出・生成されず機能差が出るため**、`skill-templates` と `tool-detection` を整合し、`openspec-onboard` の生成数を本家と一致させた）

### パッチ変更

- [#596](https://github.com/Fission-AI/OpenSpec/pull/596) [`e91568d`](https://github.com/Fission-AI/OpenSpec/commit/e91568deb948073f3e9d9bb2d2ab5bf8080d6cf4) [@TabishB](https://github.com/TabishB) ありがとう！ - ### バグ修正

  - 仕様命名規則を明確化 — 仕様は変更名ではなく機能名（`specs/<capability>/spec.md`）で命名する
  - タスクのチェックボックス形式の案内を修正 — apply フェーズの進捗管理には `- [ ]` 形式が必須であることを明確化

## 1.0.1

### パッチ変更

- [#587](https://github.com/Fission-AI/OpenSpec/pull/587) [`943e0d4`](https://github.com/Fission-AI/OpenSpec/commit/943e0d41026d034de66b9442d1276c01b293eb2b) [@TabishB](https://github.com/TabishB) ありがとう！ - ### バグ修正

  - オンボーディングドキュメントのアーカイブパス誤りを修正 — テンプレートを正しい `openspec/changes/archive/YYYY-MM-DD-<name>/` に変更（誤り: `openspec/archive/YYYY-MM-DD--<name>/`）

## 1.0.0

### 重大な変更

- [#578](https://github.com/Fission-AI/OpenSpec/pull/578) [`0cc9d90`](https://github.com/Fission-AI/OpenSpec/commit/0cc9d9025af367faa1688a7b2606a2549053cd3f) [@TabishB](https://github.com/TabishB) ありがとう！ - ## OpenSpec 1.0 — OPSX リリース

  ワークフローをゼロから再構築しました。OPSX では、旧来のフェーズ固定型 `/openspec:*` コマンドを、AI がアーティファクトの有無・作成できる状態かどうか・各アクションで次に何が可能になるかを理解できる、アクション単位の仕組みに置き換えました。

  ### 破壊的変更

  - **旧コマンドの削除** — `/openspec:proposal`, `/openspec:apply`, `/openspec:archive` は廃止
  - **設定ファイルの削除** — ツール固有の指示ファイル（`CLAUDE.md`, `.cursorrules`, `AGENTS.md`, `project.md`）は生成されなくなりました
  - **移行** — `openspec init` を実行して移行します。旧アーティファクトは検出され、確認のうえで整理されます

  ### 静的プロンプトから動的指示へ

  **以前:** プロジェクト状態に関係なく、AI は毎回同じ静的指示を受け取っていました。

  **現在:** 指示は 3 層から動的に組み立てられます。

  1. **コンテキスト** — `config.yaml` から読み取るプロジェクト背景（技術スタック、規約）
  2. **ルール** — アーティファクト固有の制約（例:「未知の部分には調査タスクを提案する」）
  3. **テンプレート** — 出力ファイルの実際の構造

  AI は CLI に現在の状態を問い合わせ、存在するアーティファクト、作成可能なアーティファクト、満たされた依存関係、各アクションによって次に可能になる作業を把握します。

  ### フェーズ固定からアクション単位へ

  **以前:** proposal → apply → archive の直線的なワークフローで、前の工程へ戻ったり反復したりするのが難しい構造でした。

  **現在:** 変更に対して柔軟にアクションできます。どのアーティファクトもいつでも編集でき、状態はアーティファクトグラフが自動で追跡します。

  | コマンド             | 内容                                                 |
  | -------------------- | ---------------------------------------------------- |
  | `/opsx:explore`      | 変更に着手する前にアイデアを検討する                 |
  | `/opsx:new`          | 新しい変更を開始する                                 |
  | `/opsx:continue`     | 1 つずつアーティファクトを作成する（ステップ実行）    |
  | `/opsx:ff`           | 計画系アーティファクトをまとめて作成する（高速化）    |
  | `/opsx:apply`        | タスクを実装する                                     |
  | `/opsx:verify`       | 実装がアーティファクトと一致するか検証する           |
  | `/opsx:sync`         | 差分仕様をメイン仕様へ同期する                       |
  | `/opsx:archive`      | 完了した変更をアーカイブする                         |
  | `/opsx:bulk-archive` | 複数の変更を競合検出付きで一括アーカイブする         |
  | `/opsx:onboard`      | 15 分で完走するワークフローのガイド付き体験           |

  ### 文字列マージから意味的な仕様同期へ

  **以前:** 仕様更新には、手動マージまたはファイル全体の置き換えが必要でした。

  **現在:** 差分仕様は、AI が理解できる意味的なマーカーを使います。

  - `## ADDED Requirements` — 追加する要件
  - `## MODIFIED Requirements` — 既存要件の部分更新（既存内容を残したままシナリオ追加など）
  - `## REMOVED Requirements` — 理由と移行メモ付きで削除
  - `## RENAMED Requirements` — 内容を保持したまま名称変更

  アーカイブ時は要件単位で解析するため、壊れやすい見出し一致に依存しません。

  ### 散在ファイルから Agent Skills 形式へ

  **以前:** プロジェクトルートに 8 個以上の設定ファイルがあり、スラッシュコマンドも 21 種類のツール固有の場所に異なる形式で散在していました。

  **現在:** YAML フロントマター付き Markdown を `.claude/skills/` に集約します。Claude Code / Cursor / Windsurf が自動検出でき、エディタをまたいで互換性を保てます。

  ### 新機能

  - **オンボーディングスキル** — `/opsx:onboard` がコードベースを踏まえたタスク提案と手順解説で初回の変更完走を案内（11 フェーズ、約 15 分）

  - **21 の AI ツールに対応** — Claude Code, Cursor, Windsurf, Continue, Gemini CLI, GitHub Copilot, Amazon Q, Cline, RooCode, Kilo Code, Auggie, CodeBuddy, Qoder, Qwen, CoStrict, Crush, Factory, OpenCode, Antigravity, iFlow, Codex

  - **対話式セットアップ** — `openspec init` でアニメーション付きウェルカム画面と検索可能な複数選択を表示。既に設定済みのツールはあらかじめ選択されるため、再生成しやすくなります。

  - **カスタマイズ可能なスキーマ** — `openspec/schemas/` に独自ワークフローを定義でき、パッケージコードに触れずに運用できます。チーム内でバージョン管理しながら共有できます。

  ### バグ修正

  - コマンド名にコロンが含まれる場合の Claude Code の YAML 解析失敗を修正
  - タスクファイル解析でチェックボックス行の末尾空白を許容するよう修正
  - JSON 指示出力でコンテキスト・ルールとテンプレートを分離するよう修正 — AI が制約ブロックをアーティファクトに写してしまう問題を解消

  ### ドキュメント

  - はじめに読むガイド、CLI リファレンス、概念解説を追加
  - 未実装だった「途中で編集して続行できる」といった誤解を招く記述を削除
  - OPSX 以前のバージョンからの移行ガイドを追加

## 0.23.0-1

- **[OpenSpec-J]** README の OpenSpec-J 独自文（ローカライズ版の位置づけ/同期元表記）を整理し、補足注釈を追記。
- **[OpenSpec-J]** README の「仕組み」補足（ソース・オブ・トゥルース解説）を復元し、維持用マーカーを追加。
- **[OpenSpec-J]** README と docs のコード例内に残っていた英文を日本語化し、対話例ラベルを日本語表記に統一。
- **[OpenSpec-J]** schema/OPSX 関連 docs の英語例・注記を日本語化。
- **[OpenSpec-J]** upstream 追従手順に README の同期元表記と補足マーカー維持のチェック項目を追記。

## 0.23.0

- **[OpenSpec-J]** schema/feedback コマンドの CLI 文言と補完、関連スキル手順を日本語化。
- **[OpenSpec-J]** プロジェクト設定の警告/コメント/デモガイドを日本語化し、関連テスト期待値を更新。
- **[OpenSpec-J]** 仕様テンプレート/AGENTS/スキーマの規範文ルールを日本語向けに統一（文末括弧と語尾を固定）。
- **[OpenSpec-J]** 日本語要件の規範文を「〜しなければならない。(SHALL/MUST)」形式に統一し、SHOULD/MAY は補足に限定する指示を追加。

### マイナー変更

- [#540](https://github.com/Fission-AI/OpenSpec/pull/540) [`c4cfdc7`](https://github.com/Fission-AI/OpenSpec/commit/c4cfdc7c499daef30d8a218f5f59b8d9e5adb754) Thanks [@TabishB](https://github.com/TabishB)! - ### 新機能

  - **bulk-archive スキル** — `/opsx:bulk-archive` で複数の変更を一括アーカイブ。バッチ検証、仕様衝突検出、統合確認を含む

  ### その他

  - **セットアップ簡略化** — 対話形式の設定を省き、標準的な初期値と説明コメントを含む設定ファイルを自動生成

## 0.22.0

### マイナー変更

- [#530](https://github.com/Fission-AI/OpenSpec/pull/530) [`33466b1`](https://github.com/Fission-AI/OpenSpec/commit/33466b1e2a6798bdd6d0e19149173585b0612e6f) Thanks [@TabishB](https://github.com/TabishB)! - プロジェクト設定/プロジェクト内スキーマ/スキーマ管理コマンドを追加

  **新機能**

  - **プロジェクト設定** — `openspec/config.yaml` でプロジェクト単位の挙動を設定（ルール注入、コンテキスト、スキーマ解決設定）
  - **プロジェクト内スキーマ** — `openspec/schemas/` にカスタムアーティファクトスキーマを定義
  - **スキーマ管理コマンド** — `openspec schema` コマンド（`list`, `show`, `export`, `validate`）でスキーマの確認と管理（実験的）

  **修正**

  - プロジェクト設定の `rules` が null の場合でも読み込み可能に修正

## 0.21.0

### マイナー変更

- [#516](https://github.com/Fission-AI/OpenSpec/pull/516) [`b5a8847`](https://github.com/Fission-AI/OpenSpec/commit/b5a884748be6156a7bb140b4941cfec4f20a9fc8) Thanks [@TabishB](https://github.com/TabishB)! - フィードバックコマンドと Nix flake サポートを追加

  **新機能**

  - **フィードバックコマンド** — `openspec feedback` で CLI から直接フィードバックを送信し、GitHub Issue を自動作成（メタデータ付与、手動送信へのフォールバック付き）
  - **Nix flake サポート** — `flake.nix` を追加し、Nix での導入/開発と CI 検証を提供

  **修正**

  - **Explore モードのガードレール** — 実装を明示的に禁止し、思考・探索に集中できるよう改善（アーティファクト作成は許可）

  **その他**

  - `opsx apply` の変更推論を改善 — 会話文脈から変更対象を自動推論し、曖昧なら選択を促す
  - アーカイブ時の同期判定を改善し、差分仕様の場所案内を明確化

## 0.20.0

- **[OpenSpec-J]** v0.20.0 追従のため、README/AGENTS テンプレート/スラッシュコマンドの説明文を更新。
- **[OpenSpec-J]** `openspec/AGENTS.md` と `openspec/project.md` の日本語テンプレートを更新。
- **[OpenSpec-J]** PowerShell 補完のヘッダーと表示文言を日本語化。
- **[OpenSpec-J]** `/opsx:verify` と関連するテンプレートの日本語化を反映。
- **[OpenSpec-J]** 追加/更新されたテンプレート・CLI 文言の翻訳に合わせてテスト期待値を更新。

### マイナー変更

- [#502](https://github.com/Fission-AI/OpenSpec/pull/502) [`9db74aa`](https://github.com/Fission-AI/OpenSpec/commit/9db74aa5ac6547efadaed795217cfa17444f2004) Thanks [@TabishB](https://github.com/TabishB)! - ### 新機能

  - **`/opsx:verify` コマンド** — 変更実装が仕様と一致しているか検証する

  ### 修正

  - vitest のワーカ並列数を制限し、プロセスが暴走する問題を修正
  - 検証コマンドが非対話モードで実行されるように修正
  - PowerShell 補完生成で末尾カンマが残る問題を修正

## 0.19.0

- **[OpenSpec-J]** Bash/Fish/PowerShell 補完の案内・警告・自動設定メッセージを日本語化し、関連テストを更新。
- **[OpenSpec-J]** Continue/CodeBuddy/`/opsx:explore` など v0.19.0 追加スラッシュコマンド/テンプレートの説明文を日本語化。
- **[OpenSpec-J]** テレメトリの初回通知・ヘルプ文言と README/CHANGELOG の案内を日本語化。

### マイナー変更

- eb152eb: ### 新機能

  - **Continue IDE 対応** – OpenSpec が [Continue](https://continue.dev/) 向けのスラッシュコマンドを生成し、Cursor/Windsurf/Claude Code などと並ぶ統合先を拡充
  - **Bash/Fish/PowerShell のシェル補完** – `openspec completion install` で好みのシェルにタブ補完を設定
  - **`/opsx:explore` コマンド** – 変更に着手する前にアイデアを探索・検討するための思考パートナー
  - **CodeBuddy スラッシュコマンド改善** – 互換性向上のため frontmatter 形式を更新

  ### 修正

  - サブコマンドがある場合でも、親階層のフラグ（`--help` など）を補完するよう修正
  - Windows のテスト互換性問題を修正

  ### その他

  - OpenSpec の利用状況を把握するための匿名利用統計を任意で追加。デフォルトは **オプトアウト** 方式で、`OPENSPEC_TELEMETRY=0` または `DO_NOT_TRACK=1` で無効化できます。収集対象はコマンド名とバージョンのみで、引数・パス・内容は収集しません。CI 環境では自動的に無効化されます。

## 0.18.0

- **[OpenSpec-J]** 実験的アーティファクトワークフロー（`/opsx:ff`/`/opsx:sync`/`/opsx:archive` など）の CLI 表示を日本語化し、関連テストを更新。
- **[OpenSpec-J]** `docs/experimental-workflow.md` を日本語化。
- **[OpenSpec-J]** spec-driven スキーマの apply 指示を日本語化。

### マイナー変更

- 8dfd824: OPSX 実験的ワークフローコマンドとアーティファクトシステムの拡張を追加

  **新しいコマンド:**

  - `/opsx:ff` - アーティファクト作成を早送りし、必要なアーティファクトを一括生成
  - `/opsx:sync` - 変更の仕様差分をメイン仕様に同期
  - `/opsx:archive` - 完了した変更をスマートな同期チェック付きでアーカイブ

  **アーティファクトワークフローの強化:**

  - スキーマ認識の apply 指示（インラインガイド付き、XML 出力）
  - 実験的アーティファクトワークフロー向けのスキーマ選択（エージェント）
  - `.openspec.yaml` による変更ごとのスキーマメタデータ
  - 実験的アーティファクトワークフロー向け Agent Skills
  - テンプレート読み込みと変更コンテキストのための instruction loader
  - スキーマをテンプレート同梱のディレクトリ構成に再編

  **改善:**

  - list コマンドに最終更新日時とソートを追加
  - ワークフロー支援のための変更作成ユーティリティを追加

  **修正:**

  - クロスプラットフォームの glob 互換性のためパスを正規化
  - 新規仕様ファイル作成時に REMOVED 要件を許可

## 0.17.2

- **[OpenSpec-J]** CLI 出力/エラー/ヘルプ/スピナー文言の日本語化と関連テストの期待値更新。
- **[OpenSpec-J]** テンプレート（`openspec/AGENTS.md`/`openspec/project.md`/`src/core/templates/*`）とスラッシュコマンド文面の日本語化・表記統一。
- **[OpenSpec-J]** README/運用ドキュメントの日本語化、図表の ASCII/レイアウト調整、プロジェクト案内文の整備。
- **[OpenSpec-J]** 用語統一（capability→機能）と表記ゆれの整理。
- **[OpenSpec-J]** バリデーション/デプリケーション周りの日本語ガイド強化（英日両対応のトリガー追加、集中管理）。
- **[OpenSpec-J]** ローカライズ運用ルールの整理（差分分類、changelog 方針、セッションメモ運用、参照指針）。
- `validate` コマンドの `--no-interactive` がスピナー無効化に正しく効くよう修正し、pre-commit フックや CI のハングを防止。

## 0.17.1

- `config` コマンドで pre-commit フックがハングする問題を修正（`@inquirer/prompts` を動的 import に変更）。
- 静的 import の回帰を防ぐため ESLint を追加。

## 0.17.0

### マイナー変更

- 2e71835: ### 新機能

  - `openspec config` コマンドを追加
  - XDG Base Directory 仕様に従うグローバル設定ディレクトリを追加
  - Oh My Zsh 対応のシェル補完を追加

  ### 修正

  - pre-commit フックのハングを回避するため動的 import に切り替え
  - `XDG_CONFIG_HOME` の尊重を全プラットフォームで徹底
  - zsh-installer テストの Windows 互換性を改善
  - `cli-completion` 仕様を実装に合わせて更新
  - スラッシュコマンドのハードコードされた agent フィールドを削除

  ### ドキュメント

  - README の AI ツール一覧をアルファベット順に整理し、折りたたみ表示に対応

## 0.16.0

- **[OpenSpec-J]** CHANGELOG を OpenSpec-J 用に統一し、日本語 changelog を単一化。
- **[OpenSpec-J]** 初版。upstream v0.16.0 をベースに、CLI 出力・テンプレート・AGENTS・スラッシュコマンド文面・デプリケーション警告などを日本語化。
- iFlow CLI・Antigravity など新規 AI ツール連携を追加し、スラッシュコマンド生成を強化。
- `init` 後に IDE 再起動が必要な場合の案内を追記。
- Qwen Code の TOML コマンド生成を修正し、変更提案のガイドラインを改善（設計先行の方針を明確化）。

## 未リリース

### マイナー変更

- Continue のスラッシュコマンド対応。`openspec init` が `.continue/prompts/openspec-*.prompt` を MARKDOWN frontmatter と `$ARGUMENTS` プレースホルダー付きで生成し、`openspec update` で更新します。
- Antigravity のスラッシュコマンド対応。`openspec init` が `.agent/workflows/openspec-*.md` を description-only frontmatter 付きで生成し、`openspec update` が Windsurf と同様に既存ワークフローを更新します。

## 0.15.0

- Gemini CLI、RooCode、Cline のワークフロー修正など多数の AI アシスタント連携を追加。
- Qwen Code, Qoder, CoStrict など新ツール対応。`apply` コマンドに `$ARGUMENTS` 変数を導入。
- テンプレート再生成の不具合を修正し、タイトル欠落時は change-id をデフォルト使用。

## 0.14.0

- CodeBuddy, CodeRabbit, Cline, Crush, Auggie など複数アシスタントのサポートを追加。
- アーカイブとデルタ検証を改良（ヘッダーの大文字小文字対応、`--no-validate` の尊重など）。
- VS Code devcontainer 追加、スラッシュコマンド文書を拡充。

## 0.13.0

- Amazon Q Developer CLI 連携を追加（`.amazonq/prompts/` にプロンプト生成）。

## 0.12.0

- スラッシュコマンドを関数として定義できる「ファクトリ関数」対応を追加。
- `openspec init` に非対話フラグ `--tools`, `--all-tools`, `--skip-tools` を追加。

## 0.11.0

- Codex / GitHub Copilot で YAML frontmatter + `$ARGUMENTS` を用いたスラッシュコマンドをサポート。

## 0.10.0

- `init` ウィザードの Enter キー動作を改善。

## 0.9.2

- パス解決のクロスプラットフォーム問題を修正。

## 0.9.1

- Windows 環境で Codex 連携が動作しない問題を修正。
