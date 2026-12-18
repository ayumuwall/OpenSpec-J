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

**上記に関する仕様は upstream を真とする。**

### 0.3 翻訳対象の原則

- `/openspec/` 配下は **すべて翻訳対象外**。
- `/website/` 配下は **すべて翻訳・検証対象外**。upstream の変更は人間向け文言も翻訳せず、そのまま取り込む。`website/` 用の依存関係インストール、型検査、テスト、ビルドも実施しない。
- `/test/` など配布物に含まれないファイルは原則翻訳対象外（日本語版テスト検証に必要な場合のみ変更）。
- 変更してよいのは **人間が読むテキスト** のみ。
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

### 1.2 レイヤー別方針

1. **レイヤー1：docs（ドキュメント）**
   - 対象: `README.md` / `docs/` / `CHANGELOG.md`
   - `README.md` の「最も愛されている仕様駆動開発フレームワーク。」内では、バッジの画像 URL とリンク先を本家の README と照合する。Stars と Contributors は `Fission-AI/OpenSpec`、Downloads/mo は `@fission-ai/openspec` を参照する。
   - `README_OLD.md` は更新しない（残す）。
2. **レイヤー2：schemas / OPSX スキル / コマンド生成**
   - schemas: `schemas/**`（テンプレート文言の翻訳対象）
   - OPSX スキル: `src/core/templates/skill-templates.ts`（スラッシュコマンド文言のみ）
   - コマンド生成: `src/core/command-generation/**`（ユーザー向け文言のみ）
3. **レイヤー3：CLI / init・オンボーディング / artifact engine**
   - CLI: `src/cli/**`, `src/commands/**`
   - init・オンボーディング: `src/core/init.ts`, `src/core/shared/**`, `src/ui/**`, `src/prompts/**`（ユーザー向け文言のみ）
   - artifact engine: `src/core/artifact-graph/**`（ユーザー向け文言のみ）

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

### 2.0 事前確認

```
node -v
git status -sb
git remote -v
```

- Node.js 要件（例: `>= 20.19.0`）を満たす
- 作業ブランチが clean
- `upstream` が Fission-AI/OpenSpec を指している

### 2.1 upstream を main に取り込む（タグ同期）

タグは次のように使い分ける。

- `upstream-vX.Y.Z`: 本家のリリースコミットを保存するタグ。日本語版の公開後も変更しない。
- `vX.Y.Z`: 取り込み時には本家のタグとして取得し、§3.1 の日本語版公開時に、ローカルのタグだけを日本語版のコミットへ付け替える。
- `main`: 本家のリリースコミットを指すブランチ。日本語版の変更は `ja-docs` に保持し、§2.3 で通常マージする。

過去の公開済み `vA.B.C` は日本語版を指すため、本家の同名タグとは一致しない。**`git fetch upstream --tags` は使わず、今回必要な本家タグだけを明示的に取得する。** `--no-tags` で他のタグの自動取得も抑える。

```
git fetch --no-tags upstream refs/tags/vX.Y.Z:refs/tags/vX.Y.Z
git rev-parse vX.Y.Z^{}
git checkout main
git merge vX.Y.Z^{}
git tag -a upstream-vX.Y.Z -m "upstream vX.Y.Z" vX.Y.Z^{}
```

- 再開時に今回のタグが既にある場合は、`git ls-remote upstream refs/tags/vX.Y.Z 'refs/tags/vX.Y.Z^{}'` とローカルの実コミットを照合する。注釈タグは `^{}` の行、軽量タグはタグ自体の行を実コミットとして比較する。本家と一致する場合だけ再利用する。
- `upstream-vX.Y.Z` も既にある場合は、本家の実コミットと一致することを確認して再利用し、作成コマンドを省略する。
- タグ取得が拒否された場合や参照先が一致しない場合は、強制取得・削除・付け替えをせず停止して利用者へ確認する。過去の日本語版タグを本家タグで上書きしない。
- **必ずリリースタグで取り込む。** `upstream/main` は使わない。
- `vX.Y.Z^{}` を使い、注釈タグでも確実にコミットを指すようにする。
- **main は本家リリースタグと内容が完全一致している必要がある。**
  - タグ取り込み直後に必ず確認する:
    ```
    git diff --name-status vX.Y.Z..HEAD
    ```
  - 差分がある場合はタグ内容で上書きし、内容一致を担保する:
    ```
    git restore --source vX.Y.Z -- .
    git commit -m "chore: sync main to vX.Y.Z"
    ```
  - ただし、これは一時的な内容一致確認のための追加コミットに留める。最終的には `main` / `origin/main` ともに本家リリースタグの**実コミットそのもの**を指す状態に戻すこと。
    - 例:
      ```
      git branch -f main vX.Y.Z^{}
      git push origin -f main
      ```
    - `vX.Y.Z` が注釈タグの場合は、必ず `vX.Y.Z^{}` を使って実コミットを指す。

### 2.2 差分の収集と分類

```
mkdir -p diffs
git diff --name-status upstream-vA.B.C upstream-vX.Y.Z > diffs/upstream-vA.B.C__upstream-vX.Y.Z.files.txt
git diff upstream-vA.B.C upstream-vX.Y.Z > diffs/upstream-vA.B.C__upstream-vX.Y.Z.diff
```

- 前バージョンの作業用に生成した `diffs/` 配下のファイルは削除してから新規作成する
- ここで収集するのは **upstream の前回版から今回版までの変更**であり、OpenSpec-J 全体のローカライズ差分ではない。
  - upstream で変更されていない既存の日本語訳・パッケージ名・リンク・独自ファイルは scope に現れないが、§2.3 の通常マージでそのまま保持される。
  - scope に現れない既存差分を、パッチ化して再適用したり、本家版から再構築したりしない。
- `diffs/upstream-vA.B.C__upstream-vX.Y.Z.files.txt` のリストを分類し、`diffs/upstream-vA.B.C__upstream-vX.Y.Z.scope.md` にまとめる（以下の様式）。
  - 各項目の先頭は `- [ ]`（進捗管理用）
  - 末尾に **翻訳対象外** セクションを作る（チェックボックスは付けない）

```
# Scope (upstream-vA.B.C → upstream-vX.Y.Z)

※ 唯一の進捗台帳。上から対象ファイルを必ず1件ずつ確認・作業・差分監査し、そのファイルの作業が完了した直後にだけ `- [ ]` を `- [x]` へ更新する。

## docs

- [ ] M README.md
- [ ] A docs/...

## schemas

- [ ] M schemas/...

## OPSX スキル

- [ ] M src/core/templates/skill-templates.ts

## artifact engine

- [ ] M src/core/artifact-graph/...

## コマンド生成

- [ ] A src/core/command-generation/...

## init・オンボーディング

- [ ] M src/core/init.ts

## CLI

- [ ] M src/cli/index.ts

## その他

- [ ] M package.json

## 翻訳対象外

A openspec/changes/...
M test/...
M website/...
```

- `website/**` は内容にかかわらず **翻訳対象外** セクションへ分類し、進捗用チェックボックスを付けない。

### 2.3 ja-docs に切り替え

```
git checkout ja-docs
JA_DOCS_BEFORE_MERGE=$(git rev-parse HEAD)

# 前回 upstream タグが両ブランチの祖先であることを確認する
git merge-base --is-ancestor upstream-vA.B.C ja-docs
git merge-base --is-ancestor upstream-vA.B.C main

git merge main
```

- **必ず通常の `git merge main` を使う。競合が多くても、それだけを理由に履歴異常と判断しない。**
  - docs / CLI / OPSX テンプレートを広範囲に翻訳しているため、upstream が同じ周辺を更新すれば、正しい共通祖先でも大量の競合が発生する。
  - 履歴が疑わしい場合は、競合数から推測せず `git merge-base ja-docs main` と上記 `--is-ancestor` の結果で確認する。
  - `--is-ancestor` が失敗した場合や、期待する前回 upstream タグが見つからない場合は、独自に履歴を組み替えず作業を止めて利用者へ確認する。
- 次のような「競合を減らすための合成マージ」は禁止する。
  - `git merge -s ours` で履歴だけを接続する
  - `ja-docs` の作業ツリー全体を `main` / upstream タグの内容で置き換える
  - OpenSpec-J 全体の差分をローカライズパッチとして抽出し、upstream の新ツリーへ再適用する
  - 通常マージを中止し、rebase / squash / cherry-pick などへ独断で切り替える
- 通常マージなら、upstream で同じ行が変更されていない既存のOpenSpec-J差分はGitが保持する。競合したファイルだけを§2.4に従って解消する。

### 2.4 ローカライズ反映（差分を最小に）

優先順:
1. `README.md` などドキュメント
2. schemas/テンプレート（`schemas/**`）
3. OPSX スキルテンプレート（`src/core/templates/skill-templates.ts`）
4. アーティファクトエンジン・初期化フローのユーザー向け文言
5. CLI メッセージ
6. その他
7. テスト期待値

実施ポイント:
- `scope.md` のチェックボックスを進捗の唯一の記録として更新する。**scope にチェックボックス付きで記載された対象ファイルは、例外なく必ず1ファイルずつ処理する。**
  - 1ファイルごとに、upstream 差分の確認、既存の OpenSpec-J 差分の確認、必要な競合解消・翻訳・書式追従、反映漏れがないかの目視確認までを完了させる。
  - 翻訳したファイルは §1.1.1 の確認を終えるまで `- [x]` を付けない。今回の翻訳に直訳調や意味の取りにくい表現が残っていれば、修正して再確認する。変更範囲外で見つけた問題は §2.7 の棚卸し候補に記録する。
  - 上記が完了した直後に、そのファイルの項目だけを `- [ ]` から `- [x]` へ更新してから次のファイルへ進む。
  - 未確認、作業途中、未翻訳箇所あり、競合未解消、または差分の目視確認が未実施のファイルには `- [x]` を付けない。
  - 複数ファイルを推測や一括操作でまとめて `- [x]` にしない。競合マーカーが消えたこと、ビルドが通ったこと、または日本語を含むことだけを、そのファイルの完了根拠にしない。
  - セッションをまたぐ場合や途中コミットを作る場合も、完了済みの `[x]` と未完了の `[ ]` を正確に維持する。
  - ファイルごとのチェック時点では、ビルドやテストの実行を必須としない。ビルド・テストなどの全体検証は、すべての対象ファイルの作業後に §2.5 で実施する。
  - **全チェックボックスが `[x]` になるまでは、ローカライズ作業全体を「完了」と報告せず、§2.5 または次工程へ進まない。**
- 競合解消では、ファイル全体を一律に upstream 側または日本語版側へ寄せない。次の3点を確認し、変更単位で統合する。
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

### 2.5 検証

```
pnpm build
pnpm test
node bin/openspec.js --help
node bin/openspec.js init /tmp/openspec-j-init
node bin/openspec.js validate --strict
```

- `website/**` は検証対象外とし、`pnpm --dir website ...` などの website 用コマンドは実行しない。
- **上記コマンドは実行するだけでなく、原則としてすべて成功させる。**
  - `pnpm build` と `pnpm test` が終了コード 0 で完了し、全テストが成功することを、§2.6 以降へ進むための必須条件とする。
  - テスト失敗が1件でも残っている状態で、ローカライズ作業を「完了」と報告したり、§2.6 の仕上げ、タグ付与、GitHub Release 作成、npm 公開へ進んだりしない。
  - 「テストを実行した」「失敗理由を把握した」「大部分が成功した」だけでは検証完了とみなさない。
- テストが失敗した場合は、失敗ごとに原因を切り分けて修正し、全体を再実行する。
  - 日本語化した表示文言に対して英語を期待しているテストは、§0.3 の「日本語版テスト検証に必要な場合」に該当するため、`test/` が原則翻訳対象外であっても期待値を日本語版へ更新する。
  - upstream の仕様・ロジック不具合、OpenSpec-J の実装不具合、翻訳後の期待値不一致、実行環境固有の失敗を混同しない。
  - sandbox や権限制限（例: localhost の listen 不許可）が原因と疑われる場合は、許可された環境で該当テストを再実行して、コード起因でないことを確認する。単に「環境制約」と推測して成功扱いにしない。
  - 外部サービス、認証、対応OSなどが必要で、現在の環境ではどうしても成功確認できないテストが残る場合は、独断で完了扱いにせず作業を停止し、失敗件数・対象テスト・再現コマンド・必要な利用者対応を報告する。
- 修正後は、失敗したテストだけでなく `pnpm test` を再実行し、他のテストへの回帰がないことを確認する。
- 最終報告と `SESSION_MEMO.md` には、成功した検証コマンドと全テスト件数を記録する。失敗を含む途中結果を最終的な検証結果として記録しない。
- 主要コマンドのヘルプ文言を目視確認
- テンプレート生成が日本語で崩れていないか確認
- `openspec init` で OPSX スキル生成が行われることを確認
- **scope.md の `[x]` 項目について、ファイルごとに `git diff upstream-vA.B.C upstream-vX.Y.Z -- <file>` を走らせ、upstream 側の変更が ja HEAD にも反映されているかを 1 件ずつ目視確認する**。書式のみの変更（padding / 見出し改名など）も必ず取り込む。`git diff v<前 ja 版> HEAD -- <file>` が空なのに upstream 差分が非空なら、ほぼ確実に作業漏れ。
  - この最終確認でも一括判定は行わない。各ファイルの確認結果と `scope.md` のチェック状態が一致していることを照合する。
  - `[x]` のファイルに作業漏れが見つかった場合は、直ちにその項目を `[ ]` へ戻し、修正と差分の目視確認が終わってから再度 `[x]` にする。

### 2.6 仕上げ（記録）

- `SESSION_MEMO.md` を参照し、要約して `CHANGELOG.md` に追従内容を追記。OpenSpec-J 独自変更は §3.1 の共通書式に従う。
- `README.md` の「現在の同期元は OpenSpec vX.Y.Z」を更新
- コミット前に `$session-memo` を実行して `SESSION_MEMO.md` を更新する（Codex利用時）
- GitHub Release の本文は `CHANGELOG.md` から転載せず、§3.1 の手順で別途作成する

### 2.7 定期翻訳棚卸し（差分ベース運用の盲点対策）

§2.2 の差分ベース運用は「前バージョンからの差分」しか見ないため、過去バージョンで翻訳漏れした英語文言は以後の追従作業で掘り起こされない。これを補うため、**upstream 追従とは別枠で定期的に棚卸しを実施する**。

**既存の日本語訳も見直す。** README、docs、CLI の表示文、スキルやテンプレートなどの翻訳対象から、前回の差分に含まれなかった箇所も選び、§1.1.1 の順で確認する。直訳調、不自然な日本語、誤訳、用語の不統一を探し、対象範囲と修正候補を下記の候補一覧に記録する。ファイルに `[x]` が付いていても、以前の訳文が未確認なら対象に含める。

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
  - 次回 upstream 追従作業の冒頭（§2.0 の事前確認直後）に 1 回実行し、候補一覧を `diffs/l10n-audit-<YYYY-MM-DD>.md` に保存。
  - 追従 scope と合わせて翻訳対応、または規模が大きい場合は別コミット / 別 PR に切り出す。
  - 頻度目安: 追従作業ごと（毎回）、または四半期に 1 回。
- **記録**: 棚卸しで翻訳した件は `CHANGELOG.md` に `[OpenSpec-J] 翻訳棚卸し: ...` として記載する。

---

## 3. リリース手順（タグと公開）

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

日本語版のタグを作成する前に、§2.1 で取得した本家タグを次の手順で扱う。

1. `git rev-parse vX.Y.Z^{}` と `git rev-parse upstream-vX.Y.Z^{}` が一致し、本家のコミットが保存されていることを確認する。
2. `git ls-remote --tags origin refs/tags/vX.Y.Z` が成功し、出力が空であることを確認する。既に origin にある場合は公開済みとして停止し、上書きしない。通信や認証の失敗を「タグなし」と判断しない。
3. 上記を確認できた場合だけ、ローカルの `vX.Y.Z` を削除し、検証済みの日本語版コミットに同名の注釈タグを作る。`upstream-vX.Y.Z` は保持する。

```
git checkout ja-docs
git tag -d vX.Y.Z
git tag -a vX.Y.Z -m "vX.Y.Z"
git push origin vX.Y.Z

gh release create vX.Y.Z \
  --title "vX.Y.Z - <リリース内容を表す短い日本語の概要>" \
  --notes-file /tmp/openspec-j-release-vX.Y.Z.md
```

- ローカルの `vX.Y.Z` がない場合は削除を省略する。既に検証済みの日本語版コミットを指している場合は、付け替えず再利用する。いずれも本家保存タグと origin 側の状態は確認する。
- リリースタグは `vX.Y.Z` 形式を使う（`openspec-j-vX.Y.Z` は使わない）。
- 作成後に `gh release view vX.Y.Z --repo ayumuwall/OpenSpec-J --json name,tagName,url` を実行し、保存されたタイトルが `vX.Y.Z - <概要>` 形式で意図した文言と一致することを確認する。

### 3.2 npm 公開

```
pnpm build
npm publish --access public && bash scripts/publish-homebrew.sh
```

`scripts/publish-homebrew.sh` は npm の対象版と `latest` の反映を待ち、Homebrew 更新ワークフローを起動する。実行前に `gh auth status` で tap を操作できる認証を確認する。npm 公開後にこの工程だけを再実行する場合は `bash scripts/publish-homebrew.sh` を使い、同じ npm バージョンを再公開しない。

### 3.3 Homebrew 配布（npm 公開後）

配布先は `ayumuwall/homebrew-tap`、formula は `Formula/openspec-j.rb` とする。インストールコマンドは次の形式とする。

```sh
brew install ayumuwall/tap/openspec-j
```

formula と [更新ワークフロー](https://github.com/ayumuwall/homebrew-tap/actions/workflows/openspec-j.yml) は導入済み。通常のリリースでは §3.2 のコマンドから更新を起動し、下記「自動更新」の完了を確認する。初回設定は再構築時に参照する。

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
