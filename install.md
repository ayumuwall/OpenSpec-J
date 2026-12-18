# openspec

> OpenSpec を使うと、コードを書く前に利用者とコーディングエージェントで計画を共有し、レビューできます。以下は、エージェントに CLI のインストールとプロジェクトの初期設定を依頼するための手順です。

OpenSpec をインストールし、私のプロジェクトをセットアップしてください。以下の手順を順番に進め、停止するよう指示された箇所では停止してください。

目的：OpenSpec CLI をグローバルにインストールし、利用者のプロジェクトを初期化する。

完了条件：

- `openspec --version` でバージョン番号が表示される
- 利用者が確認したプロジェクトで、`openspec init` により `openspec/` フォルダが作成または更新されている
- 利用者が使う AI コーディングツールに合わせて、OpenSpec の正しい呼び出し方を案内している

TODO:

- [ ] 利用者の確認を得て、日本語版の CLI をインストールする
- [ ] `openspec` が PATH に含まれていることを確認する
- [ ] セットアップするフォルダを確認し、そこで `openspec init --tools <ids>` を実行する
- [ ] init が実際に作成した内容と呼び出し方法を報告する

## 1. インストール

最初に `openspec --version` を実行します。すでにバージョンが表示される場合は導入済みです。その旨を伝え、`openspec version --check` で導入方法に合う更新コマンドを確認し、実行を提案して手順3へ進みます。判別できなければ元の導入方法で更新します。Homebrew で日本語版を導入した場合は、`brew update` に続けて `brew upgrade ayumuwall/tap/openspec-j` を実行します。

npm などで導入した場合は、単体実行版へ `openspec install` で切り替えられることを一度だけ提案します。利用者が選んだ導入方法を尊重し、繰り返し勧めたり、依頼なしに切り替えたりしないでください。異なる方法で導入した 2 つの `openspec` が PATH 上で競合するためです。

単体実行版を導入します（Alpine Linux は先に `apk add libstdc++ libgcc` を実行）。利用者の OS に合うコマンドを示し、確認を得てから実行して手順3へ進みます。

```bash
# macOS / Linux
curl -fsSL https://raw.githubusercontent.com/ayumuwall/OpenSpec-J/ja-docs/scripts/binary/install.sh | sh
```

```powershell
# Windows（PowerShell）
$installer = Join-Path ([System.IO.Path]::GetTempPath()) ('openspec-install-' + [guid]::NewGuid() + '.ps1')
try {
  Invoke-WebRequest -UseBasicParsing https://raw.githubusercontent.com/ayumuwall/OpenSpec-J/ja-docs/scripts/binary/install.ps1 -OutFile $installer
  powershell -NoProfile -ExecutionPolicy Bypass -File $installer
} finally {
  Remove-Item -LiteralPath $installer -ErrorAction SilentlyContinue
}
```

パッケージマネージャーを希望する場合や、インストーラーが失敗した場合は手順2へ進みます。

## 2. パッケージマネージャー（手順1で未導入の場合のみ）

`node --version` を実行します。Node.js 22.20.0 以降が必要です。Node.js がないか古い場合は、自分で導入・切り替え・バージョンマネージャーの再設定を行わず、停止してください。次の手順として https://nodejs.org または nvm などで新しいバージョンへ切り替えるコマンドを案内します。

PATH に含まれているパッケージマネージャーを使用し、npm を優先します。

```bash
npm install -g @ayumuwall/openspec@latest
pnpm add -g @ayumuwall/openspec@latest
bun add --global @ayumuwall/openspec@latest
yarn global add @ayumuwall/openspec@latest   # Yarn 1.x のみ
```

プロジェクトのロックファイルを基準に選ばないでください。グローバルインストールは、このリポジトリ自身の
依存関係をインストールする方法とは無関係です。4 つのパッケージマネージャーがどれも利用できない場合は、
その旨を伝えて停止し、独自の判断で別のインストール方法を試さないでください。Nix の場合は、代わりに
https://openspec.dev/docs/installation の Nix 節を案内してください。

実行前に正確なコマンドを示し、確認を得てください。この操作はプロジェクト外へソフトウェアを
インストールするため、利用者が別のパッケージマネージャーで管理したい場合があります。

インストールに sudo または管理者権限が必要な場合、権限エラーで失敗した場合、グローバル bin
ディレクトリが存在しない、または未設定と報告された場合は、停止して改めて確認してください。
シェルの起動ファイル（.bashrc、.zshrc、.profile、fish、PowerShell プロファイル）は決して編集せず、
それらを編集するセットアップコマンドも実行しないでください。必要な変更を示し、利用者自身に実行してもらいます。

## 3. PATH

`openspec --version` を実行します。コマンドが見つからない場合、このシェルの PATH にだけ含まれていない
可能性があります。インストール先（単体実行版は通常 `~/.local/bin`、パッケージマネージャー版はそれぞれのグローバル bin）と、利用者のシェルと OS でそのディレクトリを
PATH へ追加する方法を示し、利用者が確認するまで停止してください。Windows の単体実行版ではインストール先がユーザーの PATH に自動で追加されるため、新しいターミナルで反映されます。インストール直後に報告されたものより
古いバージョンが表示された場合は、以前のコピーが PATH 上で優先されています。続行せず、両方の
バージョンを報告してください。利用者がバージョンマネージャーを使っている場合は、PATH を変更して
回避せず、その影響を説明してください。nvm または fnm では、CLI はインストール時に有効だった
Node.js バージョンに紐づきます。asdf または volta では、shim の再生成が必要な場合があります。

## 4. 初期化

`openspec/` の配置先を利用者に尋ねる際は、まず適切だと思うフォルダを提案してください。
通常は、利用者が作業中のプロジェクトルートが適切です。選んだフォルダ名を示し、利用者が訂正できるようにします。
たとえば「現在の場所は ~/code/acme-api なので、ここに OpenSpec をセットアップします」と伝えます。
現在のディレクトリよりバージョン管理のルートを優先してください。モノレポでは、選んだパッケージと
その理由を伝えます。現在のフォルダ以外を対象にする場合は、`openspec init <path> --tools <ids>` のように
パスを渡します。

init は指定先に `openspec/` を作成し、その場所が誤っていても警告しません。対象がホームディレクトリ、
一時ディレクトリ、またはプロジェクトがまったくない場所の場合は停止し、プロジェクトの場所を確認してください。

次に、利用者が使う AI コーディングツールを確認します。まず、現在この手順を実行しているツールを候補に挙げ、
ほかに使用するツールがあるか確認します。Claude Code、Cursor、Copilot、Codex など、一般的な候補も
いくつか提示してください。新しいプロジェクトでは、既定でマシン全体のスキルを使用することを説明します。
選択した各ツールはプロジェクトをまたいでスキルを読み込み、1回の `openspec update` で更新できます。
チームで Git を通じてスキルを共有したい場合は `--scope project` を使い、スキルをコミットする各リポジトリで
`openspec update` を実行します。各ツールを `openspec init --help` にある ID へ対応付けます。Copilot は
`github-copilot`、Zoo Code は `roocode` です。`--tools` にはカンマ区切りの一覧を渡すため、使用する
ツールをすべて指定します。

`openspec init --tools <ids>` は、旧バージョンの OpenSpec が残したファイルを確認なしで自動的に削除します。
ホームディレクトリ内の `opsx-*.md` プロンプトも対象です。Codex では `~/.codex/prompts` にあります。
実行前に、`.../commands/openspec/` フォルダ、CLAUDE.md や AGENTS.md などのファイル内にある
OpenSpec のマーカーブロック、ホームディレクトリ内の `opsx-*.md` プロンプトを探してください。
見つかったものをすべて列挙し、init が削除することを明確に伝え、実行の許可を待ちます。何も見つからない
場合はその旨を伝え、確認を求めずに続行します。既存の `openspec/` フォルダは問題ではありません。
init はフォルダを更新しますが、仕様と変更提案には手を加えません。

その後、`openspec init --tools <ids>` を実行します。対象が現在のフォルダではない場合はパスも追加します。

## 5. 報告

作成されるはずの内容を推測せず、init が実際に表示したスキルの数と場所、設定ファイルの行、
「セットアップが必要」という注意事項、再起動や再読み込みが必要な対象を報告します。
OpenSpec はスキルだけを導入するため、コマンドファイルが 0 件でも正常です。

最後に、init の「はじめに」に表示された呼び出し方を伝えます。多くのツールでは
`/openspec-propose`、Codex では `$openspec-propose`、Kimi Code では
`/skill:openspec-propose` です。通常の言葉で作業を依頼することもできます。

それでは、上記の TODO に沿って OpenSpec CLI をインストールし、このプロジェクトを初期化してください。
最後に、利用者が使う AI コーディングツールで OpenSpec を呼び出す方法を案内してください。

エージェント向けの追加情報：https://openspec.dev/llms.txt
