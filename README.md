<p align="center">
  <a href="https://github.com/ayumuwall/OpenSpec-J">
    <picture>
      <source srcset="assets/openspec_bg.png">
      <img src="assets/openspec_bg.png" alt="OpenSpec ロゴ">
    </picture>
  </a>
</p>

<p align="center">
<a href="https://github.com/ayumuwall/OpenSpec-J/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/ayumuwall/OpenSpec-J/actions/workflows/ci.yml/badge.svg" /></a>
<a href="https://www.npmjs.com/package/@ayumuwall/openspec"><img alt="npm version" src="https://img.shields.io/npm/v/@ayumuwall/openspec?style=flat-square" /></a>
<a href="./LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square" /></a>
<a href="https://discord.gg/YctCnvvshC"><img alt="Discord" src="https://img.shields.io/discord/1411657095639601154?style=flat-square&logo=discord&logoColor=white&label=Discord&suffix=%20online" /></a>
</p>

> [!NOTE]
> このリポジトリは、Fission-AI/OpenSpec をベースにした日本語ローカライズ版（[OpenSpec-J](https://github.com/ayumuwall/OpenSpec-J)）です。仕様と構成は本家を尊重しつつ、日本語で利用する方に向けてドキュメントとメッセージを最適化しています。**現在の同期元は OpenSpec v2.4.2 です。**<br>
> 生成するファイルだけを日本語にしたい場合は、本家版の [Multi-Language](docs/multi-language.md) を利用できます。

<details>
<summary><strong>最も愛されている仕様駆動開発フレームワーク。</strong></summary>

[![Stars](https://img.shields.io/github/stars/Fission-AI/OpenSpec?style=flat-square&label=Stars)](https://github.com/Fission-AI/OpenSpec/stargazers)
[![Downloads](https://img.shields.io/npm/dm/@fission-ai/openspec?style=flat-square&label=Downloads/mo)](https://www.npmjs.com/package/@fission-ai/openspec)
[![Contributors](https://img.shields.io/github/contributors/Fission-AI/OpenSpec?style=flat-square&label=Contributors)](https://github.com/Fission-AI/OpenSpec/graphs/contributors)

</details>
<p></p>
OpenSpec の設計思想

```text
→ 状況に合わせて柔軟に進める
→ ウォーターフォール型にこだわらず、試行と改善を繰り返す
→ 仕組みをシンプルに保つ
→ 新規開発だけでなく既存のプロジェクトにも対応
→ 個人プロジェクトから企業規模の開発まで対応
```

<p align="center">
最新情報は <a href="https://x.com/0xTab">@0xTab on X</a> で発信しています。質問や相談は <a href="https://discord.gg/YctCnvvshC">OpenSpec Discord</a> へどうぞ。
</p>

<!-- TODO: /openspec-propose → /openspec-archive-change のワークフローの GIF デモを追加 -->

## 実際の流れ

```text
You: /openspec-explore
AI:  何を調べたいですか？
You: ダークモードを入れたいけれど、どう実装するのがよいか迷っています。
AI:  スタイル周りの構成を確認します...
     この構成なら、CSS 変数とテーマ管理用のシンプルなコンテキストを使い、
     システムの設定を自動で検出する方法がよさそうです。
     新しい依存関係は不要です。この範囲で進めますか？
You: はい、それで進めましょう。

You: /openspec-propose add-dark-mode
AI:  openspec/changes/add-dark-mode/ を作成しました
     ✓ proposal.md — 目的と変更内容
     ✓ specs/       — 要件とシナリオ
     ✓ design.md    — 技術的な方針
     ✓ tasks.md     — 実装チェックリスト
     実装に進めます。

You: /openspec-apply-change
AI:  タスクに沿って実装しています...
     ✓ 1.1 テーマコンテキストプロバイダーを追加
     ✓ 1.2 トグルコンポーネントを作成
     ✓ 2.1 CSS 変数を追加
     ✓ 2.2 localStorage と連携
     すべてのタスクが完了しました。

You: /openspec-archive-change
AI:  openspec/changes/archive/2025-01-23-add-dark-mode/ にアーカイブしました
     仕様を更新しました。次の機能に進めます。
```

<details>
<summary><strong>仕様はどのように書きますか？</strong></summary>

特別な構文を覚える必要はありません。具体的なシナリオを含む要件を、通常の Markdownで記述します。上で作成した `specs/` フォルダーには、次のような内容が入ります。

```markdown
## ADDED Requirements

### Requirement: テーマ選択
アプリでは、ユーザーがライトテーマとダークテーマを切り替えられるようにし、
初期表示にはシステムの設定を使うものとする（SHALL）。

#### Scenario: ユーザーがダークモードへ切り替える
- **WHEN** ユーザーがテーマの切り替えボタンをクリックする
- **THEN** アプリはダークモードへ切り替え、選択を保存する
```

AI が仕様を作成したら、実装に入る前に計画をレビューします。

OpenSpec 自体の開発にも OpenSpec を使っています。大規模なプロジェクトでの実例は、このリポジトリの[仕様](openspec/specs)と進行中の[変更](openspec/changes)で確認できます。

</details>

<details>
<summary><strong>OpenSpec ダッシュボード</strong></summary>

<p align="center">
  <img src="assets/openspec_dashboard.png" alt="OpenSpec ダッシュボードのプレビュー" width="90%">
</p>

</details>

## チームで OpenSpec を使う理由

個人開発では、1 つのリポジトリで OpenSpec を使い、開発者と AI が仕様をすり合わせます。チーム開発では、1 つの機能を実装するために API サーバー、Web アプリ、共有ライブラリのすべてに変更が必要なことがあります。要件を管理するチームと、それを参照するチームが異なる場合もあります。こうした作業の計画は、コードを書き始める前から必要です。

そのための仕組みが **[Stores](https://openspec.dev/docs/stores)** です。仕様と変更計画を通常の `openspec/` と同じ構成で専用リポジトリにまとめ、`git push` で共有します。どのリポジトリで作業していても、チームの全員とすべてのコーディングエージェントが同じ仕様と計画を参照できます。

- **複数のリポジトリにまたがる機能開発** — 実装が 3 つのリポジトリに分かれていても、1 件の変更として計画をまとめられます。
- **要件の共有** — プラットフォームチームが仕様を管理し、製品チームはその仕様を読み取り専用で参照します。コーディングエージェントも同じ仕様を読めるため、別途管理する Wiki と実装の食い違いを防げます。
- **実装に先立つ計画の共有** — まずストアで計画を共有し、後から各リポジトリで実装を進められます。

> ストアは **ベータ版** です。まずは [Stores ユーザーガイド](https://openspec.dev/docs/stores) を参照してください。

<a id="quick-start"></a>

## クイックスタート

**npm 版は Node.js 22.20.0 以降が必要です。**

OpenSpec をグローバルにインストールします。

```bash
npm install -g @ayumuwall/openspec@latest
```

macOS / Linux では、OpenSpec-J の [Homebrew formula](https://github.com/ayumuwall/homebrew-tap/blob/main/Formula/openspec-j.rb) も利用できます。Node.js は依存関係としてインストールされます。

```bash
brew install ayumuwall/tap/openspec-j
```

Node.js 不要の単体実行バイナリで OpenSpec-J を導入することもできます（Alpine Linux は先に `apk add libstdc++ libgcc` を実行）。

macOS / Linux：

```bash
curl -fsSL https://raw.githubusercontent.com/ayumuwall/OpenSpec-J/ja-docs/scripts/binary/install.sh | sh
```

Windows（PowerShell）：

```powershell
$installer = Join-Path $env:TEMP ([Guid]::NewGuid().ToString('N') + '.ps1')
try {
    Invoke-WebRequest -UseBasicParsing https://raw.githubusercontent.com/ayumuwall/OpenSpec-J/ja-docs/scripts/binary/install.ps1 -OutFile $installer
    powershell -NoProfile -ExecutionPolicy Bypass -File $installer
} finally {
    Remove-Item -LiteralPath $installer -Force -ErrorAction SilentlyContinue
}
```

同じ `openspec` コマンドを提供するため、別の導入方法から切り替える際は競合と PATH の優先順位を確認してください。

次に、プロジェクトディレクトリに移動して初期化します。

```bash
cd your-project
openspec init
```

> **セットアップを AI に任せる場合**　[セットアップ用プロンプト](https://openspec.dev/docs/installation#install-with-your-ai-assistant)をコーディングアシスタントへ貼り付けてください。CLI のインストール、`openspec init` の実行、結果の確認まで行います。

初期化が済んだら、AI に作業を依頼しましょう。

- **まだ何を作るか決まっていませんか？** `/openspec-explore` で気軽に相談できます。AI が既存のコードを調べ、選択肢を比較しながら、実装に入る前にアイデアを具体的な計画にまとめるのを手伝います。（[クイックスタート](https://openspec.dev/docs/quickstart)）
- **作りたいものはもう決まっていますか？** `/openspec-propose <what-you-want-to-build>` で、すぐに変更を提案できます。

どちらもデフォルトのプロファイルに含まれています。拡張ワークフロー（`openspec-new-change`、`openspec-continue-change`、`openspec-ff-change`、`openspec-verify-change`、`openspec-bulk-archive-change`、`openspec-onboard`）が必要な場合は、`openspec config profile` で選択し、`openspec update` で適用します。

スキルの呼び出し方はツールによって異なります。例えば、多くのツールでは `/openspec-propose`、Codex では `$openspec-propose` で呼び出します。普段の言葉で作業を依頼することもできます。`openspec init` を実行すると、選択したツールでの呼び出し方が表示されます。[対応ツール](https://openspec.dev/docs/supported-tools)を参照してください。1.x の `/opsx:*` コマンドから移行する場合は、[2.0 へのアップグレード](docs-lab/help/upgrade-to-2.md)を参照してください。

> [!NOTE]
> お使いのツールが対応しているかどうかは、[対応ツール一覧](https://openspec.dev/docs/supported-tools)で確認できます。現在 30 以上のツールに対応しており、今後も追加していきます。
>
> npm、Homebrew、pnpm、yarn、bun、Nix でもインストールできます。[インストールオプション](https://openspec.dev/docs/installation)を参照してください。

## ドキュメント

本家のドキュメント全体は **[openspec.dev/docs](https://openspec.dev/docs)** にあります。日本語版の一覧は [ドキュメントホーム](docs/README.md) を参照してください。

→ **[クイックスタート](https://openspec.dev/docs/quickstart)**: 最初の変更を提案してから完了するまでの手順<br>
→ **[プロジェクトのセットアップ](https://openspec.dev/docs/setup)**: `openspec init` がインストールするもの<br>
→ **[CLI](https://openspec.dev/docs/cli)**: コマンドリファレンス<br>
→ **[対応ツール](https://openspec.dev/docs/supported-tools)**: ツール連携とインストール先<br>
→ **[カスタマイズ](https://openspec.dev/docs/customize)**: プロファイル、プロジェクト設定、スキーマ<br>
→ **[Stores](https://openspec.dev/docs/stores)**: 別のリポジトリで計画し、チーム全体で共有（ベータ版）<br>
→ **[コミュニティ](https://openspec.dev/docs/community)**: カスタムスキーマの例や OpenSpec を使ったプロジェクト

## なぜ OpenSpec を使うのか？

AI コーディングアシスタントは強力ですが、要件がチャットの履歴にしか残っていないと、どのような実装になるか予測しにくくなります。OpenSpec では、簡潔な仕様をもとに、コードを書く前に何を作るかを確認できます。

- **実装前に認識をそろえる** — コードを書く前に人間と AI が仕様をすり合わせます
- **整理しやすい** — 変更ごとに、提案、仕様、設計、タスクを含む専用フォルダーが作成されます
- **柔軟に作業を進める** — 工程の順序に縛られず、どのアーティファクトも必要なときに更新できます
- **普段のツールで使える** — スキルを通じて 30 以上の AI アシスタントと連携します

### 他の開発手法との比較

**[Spec Kit](https://github.com/github/spec-kit)（GitHub）との比較** — Spec Kit は網羅的ですが、次の工程に進む条件が厳しく、多くの Markdown 文書の作成や Python 環境の準備が必要です。OpenSpec は導入や運用の負担が軽く、必要に応じて前の工程に戻れます。

**[Kiro](https://kiro.dev)（AWS）との比較** — Kiro は高機能ですが、専用の IDE が必要で、使えるモデルは Claude に限られます。OpenSpec は普段お使いのツールと連携できます。

**仕様を決めずに AI に実装を頼む場合との比較** — 仕様がないと指示が曖昧になり、結果を予測しにくくなります。OpenSpec を使うと、煩雑な手続きを増やさずに、意図した結果を得やすくなります。

## OpenSpec の更新

**CLI をアップグレードします**

単体実行バイナリで導入した場合は `openspec install` を実行します。npm で導入した日本語版は次のコマンドで更新します。

```bash
npm install -g @ayumuwall/openspec@latest
```

Homebrew でインストールした場合：

```bash
brew update
brew upgrade ayumuwall/tap/openspec-j
```

**エージェントの指示を更新します**

次のコマンドを一度実行して、マシンにインストールしたスキルを更新します。チームでスキルを Git 管理している場合は、スキルをコミットしている各プロジェクトで実行してください。

```bash
openspec update
```

## 使用上の注意

**モデルの選択**: OpenSpec には推論能力の高いモデルが適しています。計画と実装の両方に Codex 5.5 と Opus 4.7 をお勧めします。

**コンテキスト管理**: AI が作業に集中できるように、実装を始める前にコンテキストから不要な情報を取り除いてください。作業中も、その時点で必要な情報に絞りましょう。

## 貢献する

変更を提案するには、まず Issue を作成してください。そこで議論し、対応する方針が決まったら、メンテナーが実装するか、提案者に実装への協力を依頼します。

→ **[CONTRIBUTING.md](CONTRIBUTING.md)**: 最初の Issue から PR のマージまでの手順

## その他

<details>
<summary><strong>テレメトリー</strong></summary>

OpenSpec は匿名の使用状況統計を収集します。

利用傾向を把握するため、コマンド名とバージョンだけを収集します。引数、パス、コンテンツ、個人を特定できる情報は収集しません。CI 環境では収集が自動的に無効になります。

**収集を無効にするには、次のいずれかを実行してください。**
- `openspec config set telemetry.enabled false`（グローバル設定。未設定時は有効）
- `export OPENSPEC_TELEMETRY=0` または `export DO_NOT_TRACK=1`（環境変数は設定を上書き）

</details>

<details>
<summary><strong>メンテナーとアドバイザー</strong></summary>

プロジェクトの方針決定に携わるコアメンテナーとアドバイザーの一覧は、[MAINTAINERS.md](MAINTAINERS.md) を参照してください。

</details>



## ライセンス

MIT
