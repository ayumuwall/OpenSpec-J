# OpenSpec-J upstream 追従ガイド

このファイルは、OpenSpec-J の upstream 追従作業に必要な
**方針（翻訳ポリシー）と手順（実作業フロー）を記述**したものです。
**追従作業開始時はこのファイルだけを読めば十分**な状態を目指しています。

---

## 0. 基本方針（必ず守る）

### 0.1 ゴール

1. **OpenSpec の仕様・挙動は upstream と同一に保つ**
2. **日本語話者にとっての体験を向上**
3. **upstream 追従がしやすい構成を維持**

### 0.2 変更してはいけないもの

- パッケージ名は `@ayumuwall/openspec`
- GitHub リンクは `ayumuwall/OpenSpec-J`
- CLI のサブコマンド名・フラグ名・引数シグネチャ
  - 例: `openspec init`, `openspec list`, `openspec validate --strict --json`
- ディレクトリ構造
- CLI の JSON 出力形式・機械可読なインターフェース

パッケージ名と配布先は日本語版固有の値を維持する。本家を参照するリンクは §1.2 と §3.1 に従う。CLI の仕様・構造・機械可読な形式は upstream に合わせる。

### 0.3 翻訳対象の原則

- `/openspec/` 配下は **すべて翻訳対象外**。
- `/website/` 配下は **すべて翻訳・検証対象外**。upstream の変更は人間向け文言も翻訳せず、そのまま取り込む。`website/` 用の依存関係インストール、型検査、テスト、ビルドも実施しない。
- `/test/` など配布物に含まれないファイルは原則翻訳対象外（日本語版テスト検証に必要な場合のみ変更）。
- 通常の翻訳は **人間が読むテキスト** に限る。日本語版の配布設定と、日本語化に伴い必要な互換処理・検証は §2.4 と `LOCALIZATION-NOTES.md` に従う。
  - README / docs / コメント
  - CLI の description / help / エラーメッセージ / プロンプト
  - 生成テンプレート内の説明文・ラベル・ガイド文

### 0.4 OPSX の位置づけ（v1.0.0〜）

- OPSX ワークフローがデフォルト。
- `openspec init` が OPSX スキル生成まで担う。
- `openspec experimental` は互換エイリアス（非推奨）。

### 0.5 チャット/コミュニケーション

- すべて日本語で記述する。

---

## 1. 翻訳ポリシー

### 1.1 翻訳品質の最重要方針（重要）

- **英語原文を単語単位で置き換えた直訳調にしない。**
- 日本の IT 技術者が README / docs / CLI ヘルプ / CHANGELOG / リリースノートとして読んだときに、自然に意味を取れる日本語へ言い換える。
- 原文の構造や技術的な意味を保ちながら、必要に応じて語順・主語・述語・説明の粒度を日本語として読みやすい形に調整する。
- 技術用語は、日本の開発現場で一般的に通じる表現を優先する。
  - 定着しているカタカナ語は使用してよい（例: ワークフロー、テンプレート、アーカイブ、フォールバック、フェーズ）。
  - 不自然な英語混じりや直訳語は避ける（例: `opt-in 化` ではなく「明示的に実行した場合だけ有効にする方式」など）。
- 日本語に言い換えるべきか判断に迷う技術用語は、勝手に訳語を決めず、作業を進める前に利用者へ確認する。
- コマンド名・フラグ・識別子・ファイルパス・製品名など、仕様や実行に関わる固有名詞は翻訳しない。

#### 1.1.1 直訳調を避けるための翻訳と確認（必須）

日本の IT 技術者が最初から日本語で書いたように、原文を知らない読者にも意図が伝わる文章にする。英語特有の語順、比喩、慣用表現は、文脈に合わせて文全体を組み直してよい。原文の意味、情報量、ニュアンスを保ち、原文にない機能、条件、評価、保証を加えない。

次の例は OpenSpec の README での用例を想定している。文脈に応じて訳し分け、機械的に一括置換しない。

| 原文 | 避けたい直訳 | この文脈での訳例 |
|---|---|---|
| spec framework | 仕様フレームワーク | 仕様駆動開発フレームワーク |
| Our philosophy | 私たちの哲学 | OpenSpec の設計思想 |
| Work fluidly | 流動的に作業 | 柔軟に作業を進める |
| How we compare | 比較方法 | 他の開発手法との比較 |
| own requirements | 要件を所有する | 要件を管理する |
| cross-repo features | クロスリポジトリ機能 | 複数のリポジトリにまたがる機能開発 |
| locked into their IDE | IDE にロックされている | 専用の IDE に依存する |
| no-stakes thinking partner | 安全な相談相手 | 気軽に相談できる相手 |
| heavyweight | 重量級 | 導入や運用に手間がかかる |
| without the ceremony | 重い手続きを増やさずに | 煩雑な手続きを増やさずに |

**翻訳したファイルごとに、次の順で確認する。** リリース本文にも同じ手順を適用する。

1. **日本語だけで読み直す。** 英語原文と対訳の差分を閉じ、訳文を前後の見出しや段落と一緒に読む。読者が何を理解し、必要に応じて何をすればよいかを、訳文だけから説明できるか確認する。
2. **直訳調を取り除く。** 不自然なカタカナ語や比喩、抽象的で意味の取りにくい表現、主語と述語のずれ、冗長な言い回しを修正する。
3. **原文と照合する。** 意味の抜けや追加、技術的な誤りがないか確認する。特に必須と任意、条件、例外、否定、制約の違いに注意する。コマンドや構文などの保護対象は §0.2、§1.3、§1.4 に従う。
4. **表記をそろえる。** 用語集と周囲の記述に合わせ、用語、送り仮名、句読点、全角・半角、英数字前後の空白、文体を確認する。
5. **利用場面に照らす。** CLI のヘルプ、エラー、警告は、表示を読んで状況と次の操作が分かるか確認する。生成スキルは、実行する操作と利用者の確認を待つ条件が明確か確認する。

修正した箇所は、もう一度日本語だけで読み直してから原文と照合する。

#### 1.1.2 罫線図・ASCII 図の空白調整（必須）

本家のレイアウトを極力維持する。訳文を確定した後、**位置合わせには半角スペースの増減だけを使う**。図の簡略化、枠外への説明の移動、SVG などへの置き換えは行わない。

1. **対象を探す。** 翻訳対象の文書とスキル・コマンドの生成元から、罫線や矢印を使った図、分岐図、複数列に並ぶラベルを確認する。Mermaid など自動配置される図や、日本語が行末だけにあり位置がずれないツリーは調整しない。
2. **基準位置を決める。** 本家の図と照合し、枠の角、縦線、矢印の接続先、ラベルの中心など、そろえる位置を決める。半角文字・半角スペース・罫線を幅 1、日本語の全角文字を幅 **約 1.662** として行頭からの表示幅を見積もる。これは GitHub の表示例から得た目安で、フォントによって異なる。
3. **左から順にそろえる。** 各位置で「基準位置 − 現在の表示位置」を半角単位で四捨五入し、直前の余白を増減する。全角を幅 2 として整えた図では、日本語約 3 文字につき半角スペース 1 個を補うのが目安。内枠で補った分も含めて次の位置を計算し、調整済みの行に同じ補正を重ねない。完全な一致は求めず、ずれは半角の半分以内を目安にする。
4. **差分と表示を確認する。** 調整前後の図から半角スペースだけを除いて比較し、文言、罫線、矢印、改行が変わっていないことを確認する。コマンド内の空白や構文上必要なインデントは変更しない。プレビューまたは表示幅の計測で、枠の左右、矢印の接続、ラベルと分岐の対応を確認する。
5. **生成物にも反映する。** スキルの図は生成元を修正し、`pnpm build` → `pnpm generate:skills` → `pnpm regen:parity-hashes` の順に実行する。配布用スキルの図とハッシュの差分を確認し、§2.5 の検証を行う。

### 1.2 差分の分類と作業順

§2.2 で作成する `scope.md` の見出しと §2.4 の作業順は次の表にそろえる。パスは代表例。表中で `src/core/` に続く同階層のパスは先頭の `src/core/` を省略している。区分は確認作業を整理するためのもので、翻訳の可否は §0.3 に従う。

| 区分 | 主な対象 |
|---|---|
| ドキュメント | `README.md`、`CHANGELOG.md`、`docs/**`、`docs-lab/**`、貢献・運用ガイド、`skills/README.md` などの手書き文書 |
| スキーマ | `schemas/**` の定義・テンプレート、`src/core/schemas/**` のスキーマ処理 |
| OPSX スキル・テンプレート | `src/core/templates/**`（本文は主に `workflows/**`）、`src/core/shared/skill-generation.ts` などの生成元 |
| コマンド生成 | `src/core/command-generation/**`、`src/utils/command-references.ts` などのコマンド出力・参照変換 |
| アーティファクト管理 | `src/core/artifact-graph/**`、`change-metadata/**`、`archive.ts`、`specs-apply.ts`、変更・タスクの管理 |
| 初期化・更新 | `src/core/init.ts`、`update*.ts`、スキルの導入・更新・旧出力の整理、ツール検出 |
| 設定・プリセット | `src/core/project-config.ts`、`config*.ts`、`presets/**`、`lifecycle.ts` などの設定処理 |
| ストア・ワークセット | `src/core/store/**`、`worksets.ts`、`root-selection.ts`、参照先の解決・接続状態の確認 |
| 検証・診断 | `src/core/validation/**`、`parsers/**`、検証結果や診断の組み立て |
| CLI | `src/cli/**`、`src/commands/**`、`src/ui/**`、`src/prompts/**`、`src/core/completions/**` |
| 配布・ビルド・CI | `package.json`、ロックファイル、`scripts/**`、`.github/workflows/**`、Nix、ビルド・テスト設定、リリース作業用のスキル |
| 配布用スキル（生成物） | `skills/**/SKILL.md` と生成された参照ファイル。生成元の反映後に再生成して確認 |
| その他 | 既存の区分に当てはまらない単発の変更。分類理由を区分の冒頭に記す |
| 翻訳対象外 | §0.3 の対象外（`openspec/**`、`website/**`、原則 `test/**` など）と `README_OLD.md`。チェックボックスなし |

- §0.3 の除外規定を最優先する。`README_OLD.md` は更新しない。
- 除外対象を除き、手書きのガイドは置き場所を問わず「ドキュメント」に分類する。例として `.github/workflows/README.md` は「ドキュメント」、同じディレクトリの CI 定義は「配布・ビルド・CI」に置く。
- CLI の入口は「CLI」、内部処理は担当する機能で分類する。例えば `src/commands/store.ts` は「CLI」、`src/core/store/bind.ts` は「ストア・ワークセット」に置く。`src/core/shared/**` や `src/utils/**` はファイルの役割で判断する。
- `src/core/templates/skill-templates.ts` は各テンプレートを再エクスポートする。訳文は実際の生成元で修正し、配布用の生成物と分けて扱う。
- `README.md` の「最も愛されている仕様駆動開発フレームワーク。」内では、バッジの画像 URL とリンク先を本家の README と照合する。Stars と Contributors は `Fission-AI/OpenSpec`、Downloads/mo は `@fission-ai/openspec` を参照する。

### 1.3 テンプレート翻訳のルール

- 見出しやキーワード（パーサ依存）は変更しない。
  - 例: `## ADDED Requirements`
- 見出しは英語のまま、本文だけ日本語化する。
- Scenario フォーマットは維持。

### 1.4 CLI メッセージ翻訳のルール

- コマンド名・フラグは翻訳しない。
- エラーコードや識別子は変更しない。

### 1.5 用語集（優先訳）

- Spec-driven development → 仕様駆動開発
- spec → 仕様
- change → 変更
- change proposal → 変更提案
- spec delta → 仕様差分
- source-of-truth spec → 本仕様（現在の動作を示す基準となる仕様）
- capability → 機能
- tasks → タスク
- archive (動詞) → アーカイブする
- apply (動詞) → 適用する
- scaffold (動詞) → ひな形を作成する（テンプレートを生成する）
- validate → 検証する
- workflow → ワークフロー
- requirements → 要件
- scenario → シナリオ
- strict validation → 厳密検証
- user journey → ユーザー体験の流れ

---

## 2. upstream 追従フロー（作業手順）

### 2.0 事前確認・環境確認

以下では `A.B.C` を前回の本家同期版、`X.Y.Z` を今回の本家安定版とする。前回公開した日本語版は別に確認する。コマンド例の版番号・パスは実値に置き換え、各コマンドの成否を確認してから次へ進む。再開時は実施済みの操作を繰り返さず、§3.6 も参照する。

```sh
git status -sb
git remote
git fetch --no-tags origin
git branch -vv
node -v
pnpm -v
node -p 'const p=require("./package.json"); [p.name,p.version,p.engines.node,p.packageManager]'
```

- 新規着手時は `ja-docs` から開始する。`ja-docs` と `main` の作業状態、未送信コミット、リモートとの差を確認する。作業ツリーが汚れている場合は既存作業を保全し、独断で破棄・退避しない。`origin` は `ayumuwall/OpenSpec-J`、`upstream` は `Fission-AI/OpenSpec`。URL に含まれる認証情報を表示・記録しない。
- `package.json` の `engines.node` と `packageManager` を正とする。v2.4.1 の例は Node.js `>=22.20.0`、`pnpm@10.34.5`。§2.1 の取得後に対象タグの `package.json`、競合解消後に日本語版の同ファイルでも確認する。
- `git rev-parse HEAD`、前回の `upstream-vA.B.C`、前回公開した日本語版のタグ・npm 版、対象版を `SESSION_MEMO.md` に記録する。必要なら §2.9 の候補を抽出し、保存は §2.2 で `ja-docs` に戻った後に行う。

### 2.1 upstream を main に取り込む（タグ同期）

本家の `vX.Y.Z` はローカルの同名タグに取得しない。本家コミットの保存には `upstream-vX.Y.Z`、日本語版の公開には `vX.Y.Z` を使う。`git fetch upstream --tags` や `upstream/main` からの取り込みは禁止する。

```sh
git ls-remote --tags upstream refs/tags/vX.Y.Z 'refs/tags/vX.Y.Z^{}'
git fetch --no-tags upstream refs/tags/vX.Y.Z
UPSTREAM_COMMIT=$(git rev-parse 'FETCH_HEAD^{commit}')
git show "${UPSTREAM_COMMIT}:package.json" | node -p 'const p=JSON.parse(require("fs").readFileSync(0,"utf8")); [p.version,p.engines.node,p.packageManager]'
```

1. 注釈タグは `^{}` 行、軽量タグはタグ行のコミットと `UPSTREAM_COMMIT` を照合する。版番号も照合する。通信失敗、対象なし、不一致は停止する。
2. ローカルと `origin` の `upstream-vX.Y.Z` を調べる。既存なら実コミットを照合し、一致するタグを再利用する。リモートだけにあればそのタグを取得する。両方になければ `git tag -a upstream-vX.Y.Z -m "upstream vX.Y.Z" "$UPSTREAM_COMMIT"` で保存する。既存タグを付け替えない。
3. 前回の保存タグがローカルにない場合は、前回の本家リリースの実コミットと照合してから `origin` の保存タグを取得する。前回の `upstream-vA.B.C` が `main` と `ja-docs` の祖先であり、`main` と `origin/main` がともに今回の本家コミットの祖先か同一であることを `git merge-base --is-ancestor` で確認する。確認できなければ履歴を変更せず停止する。

```sh
git switch main
git merge --ff-only "$UPSTREAM_COMMIT"
test "$(git rev-parse HEAD)" = "$UPSTREAM_COMMIT"
git switch ja-docs
```

`main` は内容だけでなくコミット自体を一致させる。同期用コミット、履歴の強制変更、強制プッシュはしない。プッシュが承認された段階で `git push origin main` を行い、保存タグが未送信なら `git push origin refs/tags/upstream-vX.Y.Z` で送信する。両方の実コミットを再確認する。`ja-docs` に戻ってから台帳を作る。

### 2.2 差分の収集と分類

新規作成時のみ以下を実行する。再開時は既存の版の組、差分とチェック状態を確認し、上書きしない。

```
mkdir -p diffs
git diff --name-status upstream-vA.B.C upstream-vX.Y.Z > diffs/upstream-vA.B.C__upstream-vX.Y.Z.files.txt
git diff upstream-vA.B.C upstream-vX.Y.Z > diffs/upstream-vA.B.C__upstream-vX.Y.Z.diff
```

- 前回の台帳は §2.9 の参照が終わるまで保持する。整理対象は前回の版の組に対応する `.files.txt`、`.diff`、`.scope.md` の 3 点だけとし、履歴に保存済みで未完了の作業がないことを確認する。`l10n-audit-*`、ホワイトリスト、今回の台帳は削除しない。
- ここで収集するのは **upstream の前回版から今回版までの変更**であり、OpenSpec-J 全体のローカライズ差分ではない。
  - upstream で変更されていない既存の日本語訳・パッケージ名・リンク・独自ファイルは scope に現れないが、§2.3 の通常マージでそのまま保持される。
  - scope に現れない既存差分を、パッチ化して再適用したり、本家版から再構築したりしない。
- `diffs/upstream-vA.B.C__upstream-vX.Y.Z.files.txt` のリストを分類し、`diffs/upstream-vA.B.C__upstream-vX.Y.Z.scope.md` にまとめる（以下の様式）。
  - §1.2 の順に並べ、該当ファイルがない区分は省略する。新機能が既存の区分に収まらない場合は、関連する区分の近くに見出しを新設する。生成元は生成物より先に置き、「翻訳対象外」がある場合は末尾に置く。
  - `.files.txt` の各行を、変更種別とパスを保ったまま 1 区分にだけ記載する。改名は旧・新パスを併記した 1 件とし、新パスで分類する。削除は旧パスで分類する。
  - 確認対象には `- [ ]` を付ける。「翻訳対象外」にはチェックボックスを付けない。`website/**` は内容にかかわらず対象外とする。
  - 作成後、各区分から変更種別とパスだけを抽出した一覧を `.files.txt` と突き合わせ、件数、変更種別、パスに漏れ・重複がないことを確認する。

```
# Scope (upstream-vA.B.C → upstream-vX.Y.Z)

※ 唯一の進捗台帳。上から対象ファイルを必ず1件ずつ確認・作業・差分監査し、そのファイルの作業が完了した直後にだけ `- [ ]` を `- [x]` へ更新する。

## ドキュメント

- [ ] M README.md

## スキーマ

- [ ] M schemas/spec-driven/schema.yaml

## OPSX スキル・テンプレート

- [ ] M src/core/templates/workflows/propose.ts

## コマンド生成

- [ ] M src/core/command-generation/adapters/opencode.ts

## アーティファクト管理

- [ ] M src/core/artifact-graph/instruction-loader.ts

## 初期化・更新

- [ ] M src/core/init.ts

## 設定・プリセット

- [ ] A src/core/presets/preset.ts

## ストア・ワークセット

- [ ] A src/core/store/bind.ts

## 検証・診断

- [ ] M src/core/validation/validator.ts

## CLI

- [ ] M src/cli/index.ts

## 配布・ビルド・CI

- [ ] M package.json

## 配布用スキル（生成物）

- [ ] M skills/openspec-propose/SKILL.md

## その他

複数の機能で使う汎用のファイル状態管理のため。

- [ ] M src/core/file-state.ts

## 翻訳対象外

A openspec/changes/...
M test/...
M website/...
```

### 2.3 ja-docs への通常マージ

```
git switch ja-docs
JA_DOCS_BEFORE_MERGE=$(git rev-parse HEAD)

# 前回 upstream タグが両ブランチの祖先であることを確認する
git merge-base --is-ancestor upstream-vA.B.C ja-docs
git merge-base --is-ancestor upstream-vA.B.C main
```

両方の確認が成功した場合だけ、`JA_DOCS_BEFORE_MERGE` を `SESSION_MEMO.md` に保存し、`git merge main` を実行する。

- **必ず通常の `git merge main` を使う。競合が多くても、それだけを理由に履歴異常と判断しない。**
  - docs / CLI / OPSX テンプレートを広範囲に翻訳しているため、upstream が同じ周辺を更新すれば、正しい共通祖先でも大量の競合が発生する。
  - 履歴が疑わしい場合は、競合数から推測せず `git merge-base ja-docs main` と上記 `--is-ancestor` の結果で確認する。
  - `--is-ancestor` が失敗した場合や、期待する前回 upstream タグが見つからない場合は、独自に履歴を組み替えず作業を止めて利用者へ確認する。
- 次のような「競合を減らすための合成マージ」は禁止する。
  - `git merge -s ours` で履歴だけを接続する
  - `ja-docs` の作業ツリー全体を `main` / upstream タグの内容で置き換える
  - OpenSpec-J 全体の差分をローカライズパッチとして抽出し、upstream の新ツリーへ再適用する
  - 通常マージを中止し、rebase / squash / cherry-pick などへ独断で切り替える
- 通常マージなら、upstream で同じ行が変更されていない既存のOpenSpec-J差分はGitが保持する。競合は §2.4 に従って解消し、自動マージされた変更も台帳に従って確認する。

### 2.4 ローカライズ反映（差分を最小に）

§1.2 の分類順に作成した §2.2 の `scope.md` を上から処理する。新設した区分も台帳の位置に従う。

- ビルドを妨げる競合や依存関係の競合は先に解消してよい。台帳の完了判定は順番を守り、先に解消したファイルも個別に確認する。対象外のテスト・設定も競合を残さない。
- マージ後、`package.json`、`pnpm-lock.yaml`、ワークスペース設定を確認し、最初のビルド・生成前に `pnpm install --frozen-lockfile` を実行する。失敗したら依存関係の差分を調べ、凍結を外して回避しない。ルートのロックファイル変更時は CI の `scripts/update-flake.sh` による `flake.nix` のハッシュ検査も確認する。
- スキルの生成元や配布用スキルに変更がある場合は、生成元の確認後、「配布用スキル（生成物）」の確認前に `pnpm build` → `pnpm generate:skills` → `pnpm regen:parity-hashes` を実行する。台帳に生成物の区分がない場合も、生成元に変更があれば再生成する。生成物に問題があれば生成元で修正し、再生成する。
- 生成物も台帳の 1 ファイルごとに差分を確認する。再生成で台帳外のファイルにも差分が生じた場合は、再生成直後に個別に点検する。上流の変更一覧には追加しない。
- 翻訳対象の処理後、必要なテスト期待値・ハッシュの差分を確認する。検証用の修正が必要でも、§0.3 で対象外としたテストは進捗の集計に含めない。

実施ポイント:
- `scope.md` のチェックボックスを進捗の唯一の記録として更新する。**scope にチェックボックス付きで記載された対象ファイルは、例外なく必ず1ファイルずつ処理する。**
  - 1ファイルごとに、upstream 差分の確認、既存の OpenSpec-J 差分の確認、必要な競合解消・翻訳・書式追従、反映漏れがないかの目視確認までを完了させる。
  - 翻訳したファイルは §1.1.1 の確認を終えるまで `- [x]` を付けない。今回の翻訳に直訳調や意味の取りにくい表現が残っていれば、修正して再確認する。変更範囲外で見つけた問題は §2.9 の棚卸し候補に記録する。
  - 上記が完了した直後に、そのファイルの項目だけを `- [ ]` から `- [x]` へ更新してから次のファイルへ進む。
  - 未確認、作業途中、未翻訳箇所あり、競合未解消、または差分の目視確認が未実施のファイルには `- [x]` を付けない。
  - 複数ファイルを推測や一括操作でまとめて `- [x]` にしない。競合マーカーが消えたこと、ビルドが通ったこと、または日本語を含むことだけを、そのファイルの完了根拠にしない。
  - セッションをまたぐ場合や途中コミットを作る場合も、完了済みの `[x]` と未完了の `[ ]` を正確に維持する。
  - ファイルごとのチェック時点では、ビルドやテストの実行を必須としない。ビルド・テストなどの全体検証は、すべての対象ファイルの作業後に §2.5 で実施する。
  - **全チェックボックスが `[x]` になるまでは、ローカライズ作業全体を「完了」と報告せず、§2.5 または次工程へ進まない。**
- 競合解消では、ファイル全体を一律に upstream 側または日本語版側へ寄せない。次の3点を確認し、変更単位で統合する。追加・削除で片側に存在しない場合は存在する版を確認し、改名の場合は旧・新パスを使い分ける。
  ```
  git diff upstream-vA.B.C upstream-vX.Y.Z -- <file>
  git show "${JA_DOCS_BEFORE_MERGE}:<file>"
  git show "main:<file>"
  ```
  - upstream の仕様・ロジック・書式変更を取り込む
  - 人間向け文言は既存の日本語を維持し、新規・変更箇所を自然な日本語へ翻訳する
  - パッケージ名、リンク、`OPENSPEC-J:NOTE` などOpenSpec-J固有差分を維持する
- 変更箇所のみ翻訳し、未変更箇所は現行を維持
- **upstream の書式変更（whitespace / padding / 見出し改名 / 表カラム幅 / ASCII 図の整形など）も追従対象**。翻訳と同時にこれらの整形差分も必ず ja 側へ反映する（本文の内容変更がなく純粋な書式更新だけでも対象）
- 図の追加や変更がある場合は、本家の書式と訳文を反映した後に §1.1.2 の手順で空白を調整する。
- コマンド名・フラグ・ファイルパスは翻訳しない
- `OPENSPEC-J:NOTE` を維持
- README_OLD.md は同期対象外
- 翻訳対象外（/openspec/, /website/, /test/ など）は翻訳目的で編集しない。`website/**` の upstream 変更は未翻訳のまま取り込み、OpenSpec-J 固有のリンクや設定だけを維持する
- マージと競合解消の直後に、OpenSpec-J の不変条件を確認する。
  ```
  node -p "require('./package.json').name"
  test -f AGENTS.OpenSpec-J.md
  test -f LOCALIZATION-NOTES.md
  git diff --exit-code "$JA_DOCS_BEFORE_MERGE" -- README_OLD.md
  ```
  - パッケージ名が `@ayumuwall/openspec` であること
  - `AGENTS.OpenSpec-J.md` / `LOCALIZATION-NOTES.md` が残っていること
  - `README_OLD.md` が変更されていないこと
  - `rg '@fission-ai/openspec|Fission-AI/OpenSpec' package.json scripts src` で、OpenSpec-J用に維持すべき名前・リンクが本家へ戻っていないか目視確認すること（upstream参照として意図した記述は除外）
- 翻訳が一通り終わったら `LOCALIZATION-NOTES.md` を確認し、**文字列置換では解消できないロジック変更**の有無を点検
  - 新しく見つけた「ロジック変更しないと本来意図どおりに動かない例外」があれば `LOCALIZATION-NOTES.md` に追記する

### 2.5 ビルド・自動テスト

全対象の個別確認が済み、`git ls-files -u` の出力が空であることを確認する。`website/**` は翻訳・検証対象外。初回の依存関係の導入は §2.4 で行う。

```sh
git diff --check -- . ':(exclude)diffs/*.diff'
git diff --cached --check -- . ':(exclude)diffs/*.diff'
pnpm build
pnpm lint
OPENSPEC_RELEASE_UPGRADES=1 pnpm test
```

- 空白検査から除外するのは差分そのものを保存したファイルだけとする。本家由来の空白の指摘は本家との差分を照合して記録し、無関係な書式修正を混ぜない。
- ビルド、Lint、全テストの終了コード 0 と失敗 0 件を必須とする。通常の `pnpm test` だけでは `test/cli-e2e/upgrade-from-releases.test.ts` が有効にならない。対象版でも環境変数・試験対象・ダウンロード元を確認する。この試験は本家の旧版からの更新を扱うため、§2.6 の日本語版の試験も行う。
- スキップはテスト名、条件、件数を記録する。現在の OS に該当しない試験は失敗に数えず、次の工程に進める。OS 固有の試験は対象 OS の実行結果を確認する。例えば macOS で対象外の Windows PowerShell 試験は 対象コミットの Windows 環境で確認し、未確認なら明記する。通常の CI が `ja-docs` で自動実行されるとは限らないため、対象のワークフローと実行結果を照合する。任意試験は対象機能と今回の差分から実施要否を判断する。理由不明のスキップ、必要な試験の未実施、通信・認証・権限エラーは成功に含めず、解消するまで公開しない。
- 失敗は本家の問題、日本語版の実装、訳文と期待値の不一致、実行環境に切り分ける。権限制限が疑われる場合は許可された環境で再現する。§0.3 に従い、意図した日本語表示に合わせて期待値を修正する。失敗を隠すために検査を弱めない。
- 修正後は必要な生成処理と全テストを再実行する。失敗が残る場合は後続工程に進まず、該当テスト、再現手順、残る対応を報告する。最終結果は §2.8 に記録する。
- 図は §1.1.2 に従って表示と差分を確認する。`scope.md` の各 `[x]` について、本家の版間差分と `git diff "$JA_DOCS_BEFORE_MERGE" -- <file>` を 1 件ずつ目視照合する。未コミットの変更も含め、追加ファイルは実ファイル、改名は旧・新両パスを確認する。差分が空なら既に反映済みかを調べる。漏れがあれば該当項目を `[ ]` に戻し、§2.4 から再確認する。

### 2.6 CLI・移行・実機動作確認

#### 隔離したプロジェクトでの確認

リポジトリ直下から実行する。毎回新しい一時ディレクトリを使い、普段のホームやグローバルスキルを変更しない。以下は macOS・Linux の例。後続の試験も同様に隔離する。

```sh
(
  set -e
  CLI="$PWD/bin/openspec.js"
  QA=$(mktemp -d)
  echo "$QA"
  export HOME="$QA/home" USERPROFILE="$QA/home" CODEX_HOME="$QA/codex"
  export XDG_CONFIG_HOME="$QA/config" XDG_DATA_HOME="$QA/data" XDG_CACHE_HOME="$QA/cache"
  export OPENSPEC_TELEMETRY=0 DO_NOT_TRACK=1 OPENSPEC_NO_UPDATE_CHECK=1
  mkdir -p "$HOME" "$QA/project"
  cd "$QA/project"
  node "$CLI" --help
  node "$CLI" init --scope project --tools claude,codex --profile core --language ja --no-animation
  node "$CLI" new change qa-audit
  node "$CLI" instructions apply --change qa-audit --json
  node "$CLI" doctor
  mkdir -p openspec/changes/qa-audit/specs/greeting
  cat > openspec/changes/qa-audit/specs/greeting/spec.md <<'SPEC'
## ADDED Requirements

### Requirement: あいさつの表示
システムは起動時に日本語のあいさつを表示しなければならない（SHALL）。

#### Scenario: 日本語で起動する
- **WHEN** 利用者が日本語で起動する
- **THEN** 「こんにちは」と表示される
SPEC
  node "$CLI" validate --all --strict --no-interactive
)
```

- 主要コマンドの日本語ヘルプ、生成されたスキルの本文・配置・呼び出し例、未完成の計画に対する `blocked` と不足項目、診断内容を確認する。試験用変更が実際に検証され、失敗 0 件であることを必須とする。
- 対象なしの `validate --strict` は非対話環境で失敗する。固定の一時パスやツールの自動検出にも依存しない。

#### 既存仕様の比較

- 今回の `openspec/` の追跡対象を、空ディレクトリや未追跡ファイルが混ざらない一時環境に複製する。マージ未コミット時は今回の本家タグから取り出し、作業ツリーと一致することを確認する。同じ入力で前回公開した日本語版と今回の CLI の `validate --all --strict --no-interactive` を実行し、終了コード、対象名、警告・エラーの種類と内容を比較する。
- 新規・悪化・原因不明の失敗は停止して調査する。本家の仕様変更が疑われる場合は同じ版の本家 CLI でも再現を確認する。翻訳対象外の既存問題だけが両版で同じように再現し、今回の変更に起因しないと確認できた場合は、件数と根拠を記録して進める。検証成功とは記載しない。過去の失敗件数を固定の許容値にしない。

#### 前回公開した日本語版からの更新

- 一時環境に `@ayumuwall/openspec@<前回公開版>` を正確な版指定で導入し、その CLI でプロジェクトを初期化する。未編集の生成物を含む例と、利用者が一部を編集した例を別々に用意する。
- 今回の CLI で `update --dry-run --json` を確認後、試験用コピーに `update` を実行する。更新計画と実際の差分、旧出力の識別、ローカル編集の扱い、再実行時の差分を本家の仕様と照合する。`--force` で確認を省略しない。グローバル導入に変更があれば隔離したホームでその経路も確認する。

#### AI ツールでの実機確認

- Claude Code と Codex で生成スキルの認識、提案、計画提示後の停止、別の明示依頼による適用、アーカイブを試す。実装やファイル変更は試験プロジェクトに限定する。対象版のプロファイルに合わせて呼び出し方を確認する。
- 外部サービスに渡すのは送信許可のある試験用ファイルだけとする。CLI での生成確認と AI ツールでの実行結果を区別し、ツール名、版、確認範囲、未実施理由を記録する。必要な認証や許可がない場合は未確認として報告し、実施済みとしない。

### 2.7 配布パッケージ検証

`scripts/pack-version-check.mjs` はリポジトリ直下で npm のアーカイブを作り、終了時に削除する。既存の同名ファイルを上書きしないよう、事前に確認し、必要なら別の場所に保全してから実行する。

```sh
pnpm check:pack-version
PACK_DIR=$(mktemp -d)
pnpm pack --pack-destination "$PACK_DIR"
```

- `check:pack-version` では npm のパッケージを一時導入して版を照合する。さらに今回の `.tgz` を `tar -tzf` で確認し、CLI、ビルド成果物、スキーマ、README が揃い、ログ・認証情報・作業メモが入っていないことを確認する。
- この `.tgz` を別の一時ディレクトリに `npm install --prefix <一時ディレクトリ> <tgzの絶対パス>` で導入する。そこにある `node_modules/.bin/openspec` で `--version`、日本語ヘルプ、§2.6 の初期化を確認する。生成スキルと配布用スキルは対象ツール固有の差を考慮して確認する。パッケージはコミットしない。

### 2.8 仕上げ・記録

- `SESSION_MEMO.md` を直接更新する。前後の版・コミット、台帳、主要な判断、検証コマンド、最終的な成功・失敗・スキップ件数、既存の問題、未実施事項、再開位置を記録する。最終報告でも検証結果と制約を明示する。トークンなどは記録しない。
- `CHANGELOG.md` の「次回リリース予定」から今回公開する項目を対象版の冒頭に移し、重複を除く。未公開の項目は残す。独自変更は §3.1 の共通書式に従う。`README.md` の同期元を更新し、§1.1.1 と §1.2 の確認を行う。GitHub Release 本文は §3.1 で別途作成する。
- 仕上げで配布内容が変わった場合は §2.7 を再実行する。実装や生成元も変わった場合は §2.4 以降の該当工程と全テストをやり直す。競合解消のステージ漏れ、意図しない変更、未追跡の必要ファイルがないことを確認し、§4 に従って承認された範囲でコミット・プッシュする。

### 2.9 定期翻訳棚卸し（差分ベース運用の盲点対策）

§2.2 の差分ベース運用は「前バージョンからの差分」しか見ないため、過去バージョンで翻訳漏れした英語文言は以後の追従作業で掘り起こされない。これを補うため、**upstream 追従とは別枠で定期的に棚卸しを実施する**。

**既存の日本語訳も見直す。** README、docs、CLI の表示文、スキルやテンプレートなどの翻訳対象から、前回の差分に含まれなかった箇所も選び、§1.1.1 の順で確認する。直訳調、不自然な日本語、誤訳、用語の不統一を探し、対象範囲と修正候補を下記の候補一覧に記録する。ファイルに `[x]` が付いていても、以前の訳文が未確認なら対象に含める。

定期棚卸しでは、直近の差分に含まれない既存の図も §1.1.2 に従って確認し、ずれがある箇所だけを調整する。

**英語の翻訳漏れは以下の方法で検出する。** 以下の A − B と文字列の抽出条件は、英語の検出にのみ適用する。

- **起点**: **v1.0.0 以降**を対象とする。
- **対象ファイル**: 下記 A から B を差し引いた集合（`A - B`）。`test/` と `/openspec/` は対象外。
  - **A**: `src/**/*.ts` のうち、v1.0.0 以降に upstream で一度でも変更されたファイル
  - **B**: 直近の `diffs/upstream-vX.Y.Z__upstream-vX'.Y'.Z'.scope.md` で `[x]` が付いているファイル（§2.4 のファイルごとの確認を直前に実施済みのため除外）
- **検出方法**: 各ファイルから以下の呼び出しの文字列リテラルを抽出し、「日本語を含まない & 英単語 3 文字以上が連続する」ものを候補として拾う。
  - `console.log` / `console.error` / `console.warn`
  - `throw new Error`
  - `ora(...)` / `spinner.text = ...` / `spinner.fail(` / `spinner.succeed(` / `spinner.start(` / `spinner.warn(`
  - `message:`（inquirer プロンプト等）
  - `chalk.*(` で括られたユーザー向け文字列
- **除外**: コマンド名・フラグ・識別子・URL・エラーコード・ファイルパス・YAML キー等は翻訳対象外（§0.2 / §1.3）。ホワイトリストは必要に応じて `diffs/l10n-audit-whitelist.txt` に切り出す。
- **実施タイミング**:
  - 追従時は §2.0 で前回台帳を参照し、§2.2 で `ja-docs` に戻った後に候補一覧を `diffs/l10n-audit-<YYYY-MM-DD>.md` に保存。
  - 追従 scope と合わせて翻訳対応、または規模が大きい場合は別コミット / 別 PR に切り出す。
  - 頻度目安: 追従作業ごと（毎回）、または四半期に 1 回。
- **記録**: 棚卸しで翻訳した件は `CHANGELOG.md` に `- **[OpenSpec-J]** 翻訳棚卸し: ...` として記載する。

---

## 3. リリース手順（タグと公開）

### 3.0 公開前の最終確認

- 公開の指示がある場合に限り、以下の公開操作を行う。リリース準備だけの依頼では日本語版リリースタグの作成・送信、Release 作成、npm 公開、配布ワークフローの起動は行わない。
- §2.5〜§2.8 の最終結果と残件を確認する。`ja-docs` がクリーンで、検証したコミットと `origin/ja-docs` が一致していることを確認し、`RELEASE_COMMIT=$(git rev-parse HEAD)` を記録する。`main` と `origin/main` は今回の本家コミットに一致し、`upstream-vX.Y.Z` の実コミットが日本語版の祖先であることを確認する。
- `package.json`、配布パッケージ、CLI、README の対象版とタグ名を照合する。ローカルの `.tgz`、未コミットの修正、古い `dist/` を公開版と取り違えない。リリース前の最終コミットで §2.7 を確認する。
- `gh auth status`、`npm whoami` で認証状態を確認し、対象リポジトリ・パッケージへの公開権限も確認する。認証情報は表示・記録しない。GitHub のタグ・Release、npm の対象版と `latest`、tap の現行版を確認し、一部でも公開済みなら §3.6 に従う。通信失敗や権限不足を「未公開」と扱わない。

### 3.1 リリースタグ付与と GitHub Release 作成

#### OpenSpec-J 独自変更の共通書式（Release・CHANGELOG）

- 従来の箇条書き形式に統一し、各項目を必ず `- **[OpenSpec-J]** ` で始める。
- GitHub Release では本文の冒頭、`CHANGELOG.md` では対象バージョンの見出し直後にまとめ、本家の変更点より先に記載する。
- 独自変更だけの見出し（`## [OpenSpec-J]`、`## OpenSpec-J の変更` など）や、箇条書きに含まれない導入段落は追加しない。
- `翻訳棚卸し:` などの補足は太字タグの後に置く。タグを太字にしない形式や、補足まで太字に含める形式を混在させない。
- Release と CHANGELOG の独自変更は、同じ変更内容をこの書式で記載する。本家の変更点については、引き続き下記の手順で GitHub Release 本文を取得・翻訳する。

```markdown
- **[OpenSpec-J]** OpenSpec vX.Y.Z の変更を取り込み、追加・変更された利用者向け文言を日本語化
- **[OpenSpec-J]** 動作確認で見つかった案内文の誤訳と用語の不統一を修正
- **[OpenSpec-J]** 翻訳棚卸し: CLI に残っていた英語の案内を日本語化
```

リリース本文は次の順序・内容で作成する。

1. 冒頭に、今回のローカライズで発生した OpenSpec-J 独自の変更を上記の共通書式で記載する。
2. upstream（`Fission-AI/OpenSpec`）の対象バージョンの GitHub Release 本文を取得し、自然な日本語に翻訳して記載する。
   - GitHub Release 本文を正とし、`CHANGELOG.md` の内容を代用しない。
   - コマンド名・フラグ・識別子・ファイルパス・リンクなどは翻訳しない。
3. 前回の OpenSpec-J リリースから今回のリリースまでに、OpenSpec-J ではリリースしなかった upstream バージョンがある場合は、その各バージョンの GitHub Release 本文も取得・翻訳して併記する。
   - 例: OpenSpec-J の前回リリースが `v1.4.0`、今回が `v1.6.0` で、`v1.5.0` をリリースしていない場合は、upstream の `v1.5.0` と `v1.6.0` の両方を含める。
   - **リリース文は新しいものを上にする。** 冒頭の OpenSpec-J 独自変更に続けて、upstream のバージョンごとに見出しを分け、新しい順に記載する。上記の例では `v1.6.0`、`v1.5.0` の順とする。各バージョン内のセクションは原文の順序を保つ。

upstream の GitHub Release 本文は、対象となる各バージョンについて次のように取得する。

```
gh release view vX.Y.Z \
  --repo Fission-AI/OpenSpec \
  --json body \
  --jq '.body' \
  > /tmp/openspec-upstream-release-vX.Y.Z.md
```

取得後は、リリース本文を作成する前に次を確認する。

- `/tmp/openspec-upstream-release-vX.Y.Z.md` が空でなく、対象タグの GitHub Release 本文であること。
- `CHANGELOG.md` の文章を取得元や代替本文として使用していないこと。`CHANGELOG.md` は OpenSpec-J 独自変更の確認にだけ使用する。
- upstream 本文の導入文、`New` / `Improved` / `Fixed`、新規コントリビューター、謝辞、`Full Changelog` などの全セクションを確認し、日本語版にも同じ順序と対応関係で含めること。
- PR / Issue 番号、ユーザー名、コマンド名、フラグ、識別子、ファイルパス、比較リンクを省略・改変していないこと。
- OpenSpec-J で未リリースの upstream バージョンが複数ある場合は、各バージョンの本文を個別ファイルへ取得し、新しい順に全件含めること。

リリース本文の作成後は、公開前に次を照合する。

1. 冒頭が `- **[OpenSpec-J]** ` で始まり、独自変更の全項目が共通書式に揃っている。
2. その後に対象となる各 upstream バージョンの見出しが新しい順に並び、今回の対象バージョンが先頭にある。
3. 各 upstream 本文の箇条書きが日本語版の箇条書きと1対1で対応し、追加・欠落・別バージョンとの混在がない。
4. upstream の全リンクとクレジットが保持されている。
5. GitHub Release 本文として読みやすい自然な日本語であり、`CHANGELOG.md` の転載になっていない。

作成したリリース本文をファイル（例: `/tmp/openspec-j-release-vX.Y.Z.md`）に保存したうえで、タグ付与と GitHub Release 作成を行う。

GitHub Release のタイトルは、バージョン番号だけにせず、次の形式で対象リリースの主題を添える。

```
vX.Y.Z - <リリース内容を表す短い日本語の概要>
```

- `<概要>` は upstream GitHub Release のタイトル・導入文・主要項目を基に、今回の特徴が分かる自然な日本語で作成する。
- `CHANGELOG.md` の見出しを機械的に転記せず、GitHub Release 本文と対応する内容にする。
- コマンド名、ツール名、製品名、識別子は原表記を維持する。
- 過去の OpenSpec-J Release の命名粒度も参考にし、長すぎる列挙や抽象的な「更新」「改善」だけのタイトルを避ける。
- 例: `v1.10.0 - Zed、言語指定、安全なインストール`

日本語版のタグは §3.0 で記録したコミットに付ける。`git ls-remote --tags origin refs/tags/vX.Y.Z 'refs/tags/vX.Y.Z^{}'` が成功し、出力が空で、ローカルにも同名タグがない場合の新規作成例を示す。既存タグは §3.6 で確認し、削除や付け替えをしない。

```sh
git tag -a vX.Y.Z -m "vX.Y.Z" "$RELEASE_COMMIT"
git push origin refs/tags/vX.Y.Z
git ls-remote --tags origin refs/tags/vX.Y.Z 'refs/tags/vX.Y.Z^{}'
```

送信先のタグが指す実コミットを照合した後、Release を作成する。リリースタグは `vX.Y.Z` とし、`openspec-j-vX.Y.Z` は使わない。

```sh
gh release create vX.Y.Z --repo ayumuwall/OpenSpec-J --verify-tag \
  --title "vX.Y.Z - <リリース内容を表す短い日本語の概要>" \
  --notes-file /tmp/openspec-j-release-vX.Y.Z.md
gh release view vX.Y.Z --repo ayumuwall/OpenSpec-J --json name,tagName,url,isDraft,isPrerelease
```

タイトル、タグ、安定版としての公開状態を確認し、§3.4 の Binaries の実行を追跡する。

GitHub Release 作成後も保存された本文を再取得し、作成に使用したファイルと一致することを確認する。

```
gh release view vX.Y.Z \
  --repo ayumuwall/OpenSpec-J \
  --json body \
  --jq '.body' \
  > /tmp/openspec-j-release-saved-vX.Y.Z.md

diff -u \
  /tmp/openspec-j-release-vX.Y.Z.md \
  /tmp/openspec-j-release-saved-vX.Y.Z.md
```

### 3.2 npm 公開

`@ayumuwall/openspec@X.Y.Z` が未公開で、作業ツリーと `HEAD` が §3.0 の確認時から変わっていない場合だけ、リポジトリ直下で実行する。対象は安定版とする。

```sh
npm publish --access public
```

ブラウザ承認の中断やタイムアウト時は、再試行の前に必ず §3.6 で公開状態を確認する。公開後はレジストリへの反映を待ち、次の出力を確認する。

```sh
npm view @ayumuwall/openspec@X.Y.Z version gitHead dist.integrity dist.tarball --json
npm view @ayumuwall/openspec@latest version
```

対象版と `latest` が一致し、`gitHead` が取得できる場合は `RELEASE_COMMIT` と一致することを確認する。公開版を新しい一時環境に版指定で導入し、CLI の版、日本語ヘルプ、配布された `dist/` と検証済みビルドの内容を照合する。差異があれば後続の配布を止める。確認後に §3.3 へ進む。

### 3.3 Homebrew 配布（npm 公開後）

配布先は `ayumuwall/homebrew-tap`、formula は `Formula/openspec-j.rb` とする。インストールコマンドは次の形式とする。

```sh
brew install ayumuwall/tap/openspec-j
```

formula と [更新ワークフロー](https://github.com/ayumuwall/homebrew-tap/actions/workflows/openspec-j.yml) は導入済み。通常のリリースでは §3.2 の確認後に `bash scripts/publish-homebrew.sh` を 1 回実行する。スクリプトは npm の対象版と `latest` の反映を待ち、tap のワークフローを起動する。下記「自動更新」の完了を確認する。初回設定は再構築時に参照する。

#### 初回設定

1. tap に `Formula/openspec-j.rb` を追加する。
   - 公開済みの `@ayumuwall/openspec` の npm tarball を使用し、バージョン、取得 URL、SHA256 を指定する。
   - Node.js の依存関係、`openspec` コマンドの導入、バージョン確認と日本語ヘルプの検査を定義する。
   - 本家版も `openspec` コマンドを使用するため、同時導入時の競合を確認し、インストール案内に反映する。
2. tap に更新用の GitHub Actions ワークフローを追加する。
   - 対象バージョンを入力として受け取り、下記「自動更新」の全工程を実行する。
   - tap への書き込み権限を設定する。tap 内の更新には `GITHUB_TOKEN` を使用できるが、ブランチ保護が自動 push を許可していることも確認する。
   - 同時実行を制御し、同じバージョンの再実行では不要なコミットを作成しない。
3. npm 公開成功後に、公開版の取得を確認してから tap のワークフローを起動するよう、リリース処理を接続する。
   - ローカルからは `scripts/publish-homebrew.sh` が認証済みの `gh` を使って起動する。CI から別リポジトリを起動する場合は、tap に必要な権限を持つ GitHub App または fine-grained PAT を設定する。OpenSpec-J の `GITHUB_TOKEN` は別リポジトリへの権限を持たない。
   - 手動起動も用意し、既に npm 公開済みの版や失敗した更新を再実行できるようにする。
   - 定期チェックを補助として設ける場合も、起動の主経路にはしない。公開リポジトリの定期ワークフローは、60日間活動がないと自動停止する。
4. 現在の npm 公開済みバージョンで一連の処理を実行し、formula とワークフローの導入を確認する。
5. Homebrew での導入が成功した後、`README.md` とその他のインストール案内を更新する。
   - `README.md`、`docs/`、`docs-lab/` とその他の翻訳対象ファイルから、`Homebrew`、`brew install`、`brew upgrade`、`brew uninstall`、インストールオプションへのリンクを検索し、導入・更新・削除の案内を確認する。`website/` と `openspec/` は対象外とする。
   - OpenSpec-J の Homebrew インストールコマンドを `brew install ayumuwall/tap/openspec-j` に揃え、formula のリンクは `ayumuwall/homebrew-tap` の `Formula/openspec-j.rb` を参照する。
   - Homebrew でのパッケージ更新は `brew update` の後に `brew upgrade ayumuwall/tap/openspec-j`、削除は `brew uninstall openspec-j` と案内する。CLI コマンド名は引き続き `openspec` とし、各プロジェクトの生成ファイルを更新する `openspec update` とパッケージ更新を区別する。
   - 「Homebrew（本家版）」などの説明は日本語版の配布に合わせて修正する。本家版の案内を残す場合は、本家版を導入するコマンドであることを明示する。
   - npm など既存の有効なインストールコマンドは保持し、Homebrew の案内を整合させる。同じ `openspec` を提供する別の導入方法との競合・PATH の確認も記載する。
   - 記載する Homebrew コマンドを macOS と Linux で確認し、参照先と説明の整合を確認してから公開する。formula の導入前に、利用可能なインストール方法として案内しない。

#### 自動更新

公開済みの npm バージョンを指定して手動で再実行する場合は、次のコマンドを使う。

```sh
gh workflow run openspec-j.yml --repo ayumuwall/homebrew-tap --ref main -f version=X.Y.Z
gh run list --repo ayumuwall/homebrew-tap --workflow openspec-j.yml --limit 5
gh run view <run-id> --repo ayumuwall/homebrew-tap
```

起動成功だけでは配布完了としない。`prepare`、両 OS の `verify`、`publish` がすべて成功したことを確認する。同じバージョンの再実行では、検査後に変更なしで終了する。

1. 対象バージョンの npm メタデータと tarball が取得できることを確認する。GitHub Release の公開だけを npm 公開完了の判定に使わない。
2. 安定版の配布では npm の `latest` と対象バージョンの一致を確認する。プレリリースへの更新や、既存 formula より古い版への更新は行わない。
3. 公開 tarball を取得して SHA256 を計算し、formula のバージョン・URL・SHA256 を更新する。
4. macOS と Linux で formula のインストール、`openspec --version`、日本語ヘルプを検査する。検査は更新を push する前に同じワークフロー内で実施する。
5. 全検査が成功した場合だけ、formula の変更を tap に自動コミット・push する。失敗した場合は更新を止め、失敗した工程をログに残す。
6. push した formula と実行結果を確認し、対象バージョン、tap のコミット、ワークフロー実行 URL、検査結果を `SESSION_MEMO.md` と最終報告に記録する。npm 公開成功と Homebrew 更新成功はそれぞれ確認する。

GitHub Actions の仕様は、[ワークフローの起動方法](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows)と [GITHUB_TOKEN の権限範囲](https://docs.github.com/en/actions/concepts/security/github_token)を参照する。

### 3.4 単体実行版の配布確認

- GitHub Release の公開で `.github/workflows/binaries.yml` が起動する。`gh run list --repo ayumuwall/OpenSpec-J --workflow binaries.yml --event release` から対象タグ・コミットの実行を特定し、`gh run view <run-id> --repo ayumuwall/OpenSpec-J` でビルド、全検証ジョブ、Release への添付まで確認する。手動実行時は入力タグも照合する。
- 対象タグのワークフローから重複を除いた配布対象を確認する。v2.4.1 は Linux（glibc・musl）、macOS、Windows の各 x64・arm64、計 8 件と `SHA256SUMS`。検証ジョブの分割数を配布物の数に含めない。
- 公開されたファイル名とチェックサム一覧が対象と過不足なく一致することを確認する。`SHA256SUMS` は最後に添付されるため、途中の状態で完了としない。

```sh
BIN_DIR=$(mktemp -d)
gh release download vX.Y.Z --repo ayumuwall/OpenSpec-J --dir "$BIN_DIR" \
  --pattern 'openspec-*.tar.gz' --pattern 'openspec-*.zip' --pattern SHA256SUMS
(cd "$BIN_DIR" && shasum -a 256 -c SHA256SUMS)
```

全件の照合成功を記録する。Linux では `sha256sum --check SHA256SUMS` も使用できる。失敗・待機中は §3.6 に従う。

### 3.5 全配布先の最終確認

- 日本語版タグの実コミット、Release のタイトル・本文・URL、npm の版と `latest`、Homebrew の formula と検証結果、単体実行版の全ファイルとハッシュを照合する。タグ上の `skills/` と参照ファイルが検証した生成物に一致することも確認する。
- 公開先ごとに版、コミット、URL、検証結果、未解決事項を `SESSION_MEMO.md` と最終報告に記録する。未完了の配布先があれば「一部公開」として明示する。
- 次版の更新互換性のため、`LOCALIZATION-NOTES.md` と `scripts/capture-released-fingerprints.mjs` を確認する。旧出力の識別に追加が必要なら、公開後に `pnpm build` と `node scripts/capture-released-fingerprints.mjs --only X.Y.Z` で採取する。対象版の記録、未採取理由、既存の本家・日本語版のハッシュが保持されたことを確認し、次版向けの変更として別途検証する。公開済みタグは動かさない。

### 3.6 中断・失敗時の再開

`SESSION_MEMO.md` から対象版・コミットを復元し、実際の状態を取得し直す。通信エラー、認証エラー、結果の不一致は解消するまで該当工程を進めない。完了済みの操作は繰り返さない。

| 状態 | 再開方法 |
|---|---|
| マージ・翻訳途中 | `git status`、マージ状態、マージ前コミットと台帳を照合し、最初の未完了項目から再開する。再マージや台帳の初期化はしない。 |
| タグだけがある | 本家保存タグと日本語版タグを別々に照合する。検証済みの日本語版コミットと一致するローカルタグは再利用する。送信済みなら未作成の Release から再開する。異なるコミットなら停止する。 |
| Release がある | 下書き・公開状態、タグ、タイトル、本文を確認する。重複作成せず、差異は報告する。 |
| npm 承認が中断した | §3.2 の照会で公開済みなら再公開しない。未公開が確定した場合だけ認証後に再試行する。対象版が存在し `latest` が異なる場合は反映待ちか後続版かを調べ、古い版へ戻さない。 |
| Homebrew が未完了 | 対象版の実行と tap の状態を確認する。実行中なら待ち、失敗原因を解消して §3.3 の更新だけを再開する。 |
| Binaries が未完了 | ランナー待ちは重複起動せず、失敗した場合は対象の実行を確認して失敗ジョブを再実行する。実行がない場合は `gh workflow run binaries.yml --repo ayumuwall/OpenSpec-J --ref ja-docs -f tag=vX.Y.Z` を使う。既存資産を上書きし得るため、タグ・資産・実行内容の一致と承認範囲を確認し、§3.4 を再実施する。 |

---

## 4. コミット運用

### 4.1 コミットメッセージ

- 形式: `<type>(<scope>): <title>`（scope 任意）
- type: `feat` | `fix` | `docs` | `refactor` | `perf` | `test` | `build` | `ci` | `chore` | `style` | `revert`
- 50 文字以内、命令形/現在形、末尾句読点なし
- 本文は日本語、先頭タグのみ英語

本文テンプレート:
```
主な変更:
- ～

理由 / 背景:
- ～

動作確認:
- ～

影響範囲:
- ～

互換性:
- 破壊的変更なし
# BREAKING CHANGE:
# - ～

関連:
- Issue: #123
- PR: <link>
- 参考: <link>
```

---
