# GitHub ワークフロー

## 実行のタイミング

| イベント | ワークフロー | 処理 |
| --- | --- | --- |
| プルリクエスト | `ci.yml` | Linux、macOS、Windows でのテスト、リント、アップグレードテスト、Nix ビルド |
| プルリクエスト | `binaries.yml` | 8 種類の単体実行版をビルドし、それぞれ対象の OS と CPU でテスト |
| プルリクエスト | `security.yml` | 依存関係のレビューと監査 |
| マージキュー | `ci.yml` | 変更をまとめて検査。後述の条件で結果を再利用 |
| `main` へのプッシュ | `release-prepare.yml` | Version Packages プルリクエストを更新し、そのマージ時に公開 |
| リリース公開 | `binaries.yml` | バイナリをビルド・テストしてリリースに添付 |
| 毎日 | `ci.yml` | `main` で全テストと Nix ビルド |
| 毎週 | `security.yml` | 監査 |

## 変更ごとの CI の実行範囲

`scripts/ci/classify-changes.mjs` は各プルリクエストとマージキューの各項目を次の 3 種類に分類します。判別できないものは code として扱います。

| 分類 | 変更ファイル | `ci.yml` の実行内容 | `binaries.yml` の実行内容 |
| --- | --- | --- | --- |
| docs | `docs/`、`docs-lab/`、`website/`、`assets/`、ルートの `*.md` のみ | ドキュメントを読み取るテスト | なし |
| version | `package.json` で安定版のバージョンを上げ、`CHANGELOG.md` を変更し、changeset を 1 件以上削除 | Linux で全テストを 1 回実行し、Nix でビルド | なし |
| code | その他 | 全テスト、リント、アップグレードテストに加え、Nix の入力が変わった場合は Nix ビルド | すべて |

## マージキュー

キューではベースと比較した全体の差分を分類します。同じ Git ツリー、検査区分、Nix の要否でプルリクエストの検査が成功した場合に限り、重複する検査を省略できます。コードを元に戻すと、以前ドキュメントだけを検査したツリーが再現されることがあるため、ツリーの一致だけでは判断できません。

1. プルリクエストの必須 CI ジョブが成功すると、`ci-passed-<tree>-<kind>-nix-<true|false>` をアップロードします。
2. キューはこの名前と完全に一致するものを探します。このリポジトリ内のブランチから `pull_request` で起動した `ci.yml` が正常終了した場合だけ、その結果を使います。
3. 一致するものがない場合や API エラーの場合は、全体の差分に応じた検査を実行します。たとえばフォークからのドキュメントだけの変更でも、ドキュメントの検査を実行します。リリース追跡はほかの検査の再利用にかかわらず、すべてのプルリクエストとマージグループで実行します。

## リリース

1. Version Packages プルリクエストをマージします。
2. `release-prepare.yml` が Changesets で npm に公開し、`vX.Y.Z` タグと GitHub Release を作成します。
3. `binaries.yml` がバイナリをビルド・テストし、リリースに添付します。`SHA256SUMS` が添付されるまでは、インストールスクリプトが前のリリースを導入します。

## ローカルでワークフローをテストする

[act](https://nektosact.com/) でワークフローを実行します。Docker イメージは `.actrc` で選択します。

```bash
act pull_request
```

```bash
act pull_request -j nix-flake-validate
```

```bash
act pull_request --dryrun
```
