# OpenSpec エージェント契約

ここでは、`openspec` CLI の出力をプログラムから利用する際の仕様を説明します。各出力形式は、実際に出力を生成する `src/` のコードに基づいています（2026 年 6 月 11 日の最終監査で確認済み）。

## 1. 一般的な規則

- **呼び出し 1 回につき JSON 文書は 1 つです。** `--json` モードの標準出力には、スペース 2 文字でインデントした JSON 文書が 1 つだけ出力されます。利用者向けのメッセージ、進捗表示、ストアの案内には標準エラー出力を使います。
- **ストアの案内。** テキストモードでは、ストアを使ってルートを選択すると、標準エラー出力に `Using OpenSpec root: <id> (<path>)` と表示されます。JSON モードではこの案内は表示されません。
- **キーの命名規則はコマンドによって異なります**（「既知の不一致」を参照）。store、doctor、context の出力には `snake_case` を使います。ワークフロー関連のコマンド（`status`、`instructions`、`new change`、`validate`、`list`）の出力には `camelCase` を使いますが、出力に含まれる `root` オブジェクトのストア ID は常に `store_id` です。
- **任意のキーは、値がなければ通常は省略します**（例：`root.store_id`、`member.path`）。例外として `null` を明示する場合は、各出力形式の説明に記載しています（store doctor の `git.*` や失敗時の出力など）。

## 2. 診断エンベロープ

プログラムから読み取れる診断情報（`StoreDiagnostic`）は、すべて次の共通形式で出力されます。

```json
{
  "severity": "error" | "warning" | "info",
  "code": "snake_case_string",
  "message": "human sentence",
  "target": "dotted.surface (optional)",
  "fix": "one actionable sentence/command (optional)"
}
```

診断情報の出力方法は 2 通りです。状態の確認結果は、最上位または各項目の **ステータス配列**（`status: StoreDiagnostic[]`）に格納されます。コマンドが失敗した場合は、**発生した例外** が要素 1 件の `status` 配列に変換されます。

## 3. ルートの選択と `RootOutput`

ルートを解決するすべてのコマンド（`list`、`show`、`validate`、`status`、`instructions`、`instructions apply`、`instructions archive`、`new change`、`archive`、`doctor`、`context`、`schemas`）は、同じ優先順位で1つの OpenSpec ルートを解決します:

1. `--store <id>` → 登録ストアのルート (`source: "store"`)。
2. それ以外の場合は、現在のディレクトリから上位へたどり、最初に見つかった `openspec/` を調べます。計画用のディレクトリ構成があれば `source: "nearest"` となり、`store:` の指定は無視され、標準エラー出力に警告が表示されます。設定ファイルだけがあり、有効な `store:` の指定があれば、そのストアを使います（`source: "declared"`）。
3. 最も近いルートがなく、グローバルな `defaultStore` が設定済み（`openspec config set defaultStore <id>`）→ そのストア、`source: "global_default"`。古いIDの場合はstore由来のエラーとなり、`fix` に `openspec config unset defaultStore` が示されます。
4. 最も近いルートもデフォルトもなく、登録済みのストアが存在する → エラー `no_root_with_registered_stores`。
5. ルート、デフォルト、ストアがない場合: コマンドは cwd を `source: "implicit"` として扱うことがあります。ただし `doctor`、`context`、`list`、一括 `validate` は `no_openspec_root` で失敗します。`list` は `openspec/project.md` があるレガシープロジェクトに限り、暗黙のフォールバックを維持します。

成功した JSON ペイロードには通常ルートが含まれます。ただし、成功した `schemas --json` は
§4.13 で文書化した互換性のため、意図的に素の配列のままとします:

```json
"root": { "path": "/abs/path", "source": "store" | "declared" | "global_default" | "nearest" | "implicit", "store_id": "id (only when store-selected)" }
```

**ルートを特定できなかった場合**：JSON モードでは `{ ...commandNullShape, "status": [diagnostic] }` を標準出力に書き出し、終了コード 1 を返します。

## 4. コマンドごとの JSON 出力形式

### 4.1 `list --json`
`{ "changes": [ { "name", "completedTasks", "totalTasks", "lastModified", "status": "no-tasks"|"complete"|"in-progress", "nested"?: ["<area>/<name>", ...] } ], "warnings"?: [ { "code", "name", "nested", "message" } ], "root": RootOutput }` — ここでは、変更ごとの `status` が文字列列挙型であることに注意してください。 `--specs`: `{ "specs": [ { "id", "requirementCount" } ], "root" }`。

`warnings`（空の場合は省略）は、`changes/` 配下にある、変更ではないディレクトリを報告します。現在のコードは `nested_change_directory` だけです。これは変更ディレクトリをまとめる名前空間フォルダを示します。OpenSpec の変更は常に `changes/` の直下に置くため、このようなフォルダ内の変更は指定できません。一覧の同じ項目にも `nested` が付与され、その項目の `status` は意味を持ちません。この項目を変更として扱わず、メッセージを報告し、ディレクトリには手を加えないでください。

### 4.2 `show <item> --json`
変更: `{ "id", "title", "deltaCount", "deltas": [...], "root" }`。仕様：`{ "id", "title", "overview", "requirementCount", "requirements": [...], "metadata": { "version", "format", "sourcePath"? }, "root" }`。 仕様、または変更の差分に含まれる `requirement` / `requirements` の要件は、`{ "name", "text", "scenarios": [ { "name", "rawText" } ] }` です。要件の `name` は見出しから `Requirement:` と末尾の `#` の並びを除いた文字列で、archive が MODIFIED / REMOVED / RENAMED を照合する正確な名前です。シナリオの `name` はレベル4の見出しから `Scenario:` と末尾の `#` の並びを除いた文字列で、MODIFIED のシナリオ欠落検査が比較する名前です。

### 4.3 `validate --json`
`{ "items": [ { "id", "type": "change"|"spec", "valid", "issues": [ { "level", "path", "message", "line"?, "column"? } ], "durationMs" } ], "summary": { "totals": {items,passed,failed}, "byType": {...} }, "version": "1.0", "root" }`。いずれかの項目が失敗した場合は 終了コード 1 を返します。

### 4.4 `status --json`
`{ "changeName", "schemaName", "planningHome"?: { "kind", "root", "changesDir", "defaultSchema" }, "changeRoot", "artifactPaths": { "<id>": {outputPath, resolvedOutputPath, existingOutputPaths} }, "nextSteps": ["..."], "actionContext": { "mode": "repo-local", "sourceOfTruth": "repo", "planningArtifacts", "linkedContext", "allowedEditRoots", "requiresAffectedAreaSelection", "constraints" }, "isPlanningComplete", "isComplete", "applyRequires", "artifacts": [ {id, outputPath, status: "done"|"skipped"|"ready"|"blocked", requires, missingDeps?} ], "root" }`。ストアが選択された場合、現在のパス上の最も近いプロジェクトが設定のみのルートで、その `store:` ポインターが選択されたストアを指すとき、`allowedEditRoots` は `[<declaring project>, <store>]` です。それ以外（グローバルの `defaultStore` を含む）は `[<store>]` となり、編集対象のリポジトリを確認するよう制約でエージェントに指示します。OpenSpec はストアのタスクを各リポジトリへ割り振りません。宣言元のプロジェクトは現在のプロジェクトであり、変更が触れるすべてのリポジトリではありません。`isPlanningComplete` は、スキップされていないすべての計画アーティファクトが存在することを示します。スキップ済みアーティファクトは作成せずに充足済みとして扱います。実装タスクが完了したことを意味するものではありません。`isComplete` は同じ値を持つ互換性エイリアスとして維持されます。各アーティファクトの `requires` は直接依存する ID です（すべての status に含まれるため、アーティファクトが `done` であっても推移的な必須セットを算出できます）。`missingDeps` は `blocked` の場合だけ現れます。`artifacts` 配列は依存順です。同時に ready になったアーティファクトは、アルファベット順ではなくスキーマの `artifacts:` 宣言順で並びます。そのため最初の `ready` エントリが次に書き込むアーティファクトであり、`missingDeps` も同じ順序を使います。`"skipped"` は、`.openspec.yaml` が `skip_specs: true` を宣言した変更で、`generates` パスが `specs/` 配下のアーティファクトを示します。依存関係は充足しますが、作成してはいけません。アクティブな変更がない場合は `{ "changes": [], "message", "root" }`、終了コード0です。

`--all`はバッチ処理用で、`--change`とは同時に指定できません。併用した場合は、`{ "changes": [], "root": null, "status": [d] }` という形式でエラーが返ります。出力は変更名順の`{ "changes": [ <per-change status object, no per-change root>, ... ], "root" }`です。変更提案の読み込みに失敗した場合は、その位置に`{ "changeName", "status": [d] }`を追加します。残りの処理を続け、全件分の結果を出力します。テキストモードと JSON モードのどちらでも終了コード1を返します。無効な`--schema`を指定すると、変更提案が1件もない場合でも、呼び出し全体が失敗し、上記のエラー形式で結果が返ります。

### 4.5 `instructions <artifact> --json`
`{ "changeName", "artifactId", "schemaName", "changeDir", "planningHome"?, "outputPath", "resolvedOutputPath", "existingOutputPaths", "description", "instruction"?, "context"?, "rules"?, "references"?: ReferenceIndexEntry[], "skipped"?, "warning"?, "template", "dependencies": [{id,done,path,description,skipped?}], "unlocks", "root" }`。`unlocks` は、このアーティファクトによりreadyになるものをスキーマ宣言順で示します。変更が `skip_specs: true` を宣言し、このアーティファクトがスキップされる場合は `"warning"` とともに `"skipped": true` が現れます。ファイルを作成してはいけません。`skipped: true` の依存項目はファイルなしで充足済みなので、パスを読まないでください。

`ReferenceIndexEntry`: `{ "store_id", "root"?, "specs"?: [{id,summary}], "fetch"?, "status": [] }` — 解決済みのエントリには `root` / `specs` / `fetch` が含まれます。未解決のエントリは `store_id` と警告ステータスを保持します。インデックスの上限は 50KB (`reference_index_truncated`) です。

### 4.6 `instructions apply --json`
`{ "changeName", "changeDir", "schemaName", "contextFiles": { "<artifactId>": ["/abs", ...] }, "progress": {total,complete,remaining}, "tasks": [{id,description,done}], "state": "blocked"|"all_done"|"ready", "missingArtifacts"?, "missingPrerequisites"?, "warnings"?, "instruction", "references"?, "context"?, "operationGuidance"?, "root" }`。

- **`missingArtifacts`**: apply をブロックしている必須アーティファクト（スキーマの `apply.requires`）。
- **`missingPrerequisites`**: apply の実行前に作成する必要があるアーティファクトを、依存先も含めて作成順に列挙します。`missingArtifacts` より多くなる場合があります。
- **`warnings`**: 変更自体に関する、実行をブロックしない問題。現在は、実装可能な状態で仕様差分がなく、`skip_specs: true` も宣言していない場合を報告します。この状態は `openspec validate` では拒否されます。

ルートの2つの任意フィールド（`context`、`operationGuidance`）は呼び出しごとに選択ルートから読み取ります。`context` は関連するプロジェクト情報・規約・制約を適用する必須のプロンプト入力、`operationGuidance` は組み込みワークフローと両立し、該当する場合だけ従う助言です。どちらも状態、タスク、進捗、コンテキストファイル、組み込み指示とは分離されます。

### 4.7 `instructions archive --json`
`{ "changeName", "context"?, "operationGuidance"?, "root" }`。解決済みのリポジトリ/storeルートに有効な `--change` が必要で、applyと同じ必須コンテキスト・助言ガイダンスの意味を持ちます。読み取り専用の実行時入力であり、静的archiveワークフローの返却、仕様差分の検査・マージ、本仕様への書き込み、変更の移動は行いません。

### 4.8 `new change <name> --json`
成功: `{ "change": { "id", "path", "metadataPath", "schema" }, "root" }`。失敗: `{ "change": null, "status": [d] }`、終了1。

### 4.9 `archive <name> --json`
成功時: `{ "archive": { "change", "archivedAs": "YYYY-MM-DD-name", "path", "specsUpdated", "totals"?, "warnings"? }, "root" }`。失敗時: `{ "archive": null, "root"?, "status": [d] }`、終了コード1。`specsUpdated` が true になるのは、少なくとも1つの仕様ファイルを書き込むか廃止した場合だけです（変更が最後の要件を削除した capability は仕様を削除します。変更の `.openspec.yaml` に `retire_capabilities: true` が必要です。廃止はすべて `warnings` に示され、仕様が呼出元のチェックアウト内にあった場合だけ、貼り付け可能な Git 復旧コマンドを示します）。すでに同期済みの変更は、全て0の totals と `warnings` に一覧化したスキップ情報を持ってアーカイブします。JSON モードは完全に非対話式であり、確認箇所はすべて `archive_*` コードになります。

- **`archive: null`**：コマンドが失敗したことを示します。ファイルが変更されていないことを保証するものではありません。
- **`archive_retirement_cleanup_failed`**：変更はアーカイブ済みですが、機能廃止のバックアップ検証または後処理に失敗しました。表示されたバックアップパスは変更・消失している場合があります。代替のコピー処理の後片付けに失敗し、退避したコピー元が残っていることを報告する場合もあります。後処理の前に現在のアーカイブと報告されたすべての復旧パスを確認し、必要な内容を保持してください。archive を再実行しても、これらのパスは片付けられません。
- **`archive_error`**：汎用の診断からは、ファイルが変更されたか判別できません。再実行前に変更、アーカイブ、影響する仕様を確認してください。

### 4.10 `doctor --json`
`{ "root": { "path", "source", "store_id"?, "healthy", "status": [] }, "store": { "id", "metadata": {present,valid,remote?}, "origin_url"?, "drift"?: {ahead,behind}, "status": [] } | null, "references": [...], "status": [] }`。`drift` は、Git で管理するストアのチェックアウトに追跡先が設定されている場合にのみ出力されます。最後にフェッチした時点の追跡先と比べて何コミット進んでいるか、遅れているかを示します。リモートの最新状態は取得しません。診断結果の重大度にかかわらず終了コードは 0 です。コマンドが失敗した場合の出力は `{ "root": null, "store": null, "references": [], "status": [d] }` で、終了コードは 1 です。

### 4.11 `context --json`
`{ "root": { "path", "source", "store_id"?, "role": "openspec_root" }, "members": [ { "role": "referenced_store", "id", "path"?, "remote"?, "fetch"?, "status": [] } ], "status": [] }`。パスが存在し、status が空の場合は AVAILABLE（利用可能）です。`--code-workspace <path>` は利用可能な参照先ストアだけを使い、`ref:` 接頭辞付きで `{folders:[{name,path}]}` を書き込みます。JSON モードでは結果を表示する前にファイルを書き込むため、失敗しても標準出力に出る JSON 文書は 1 つだけです。失敗: `{ "root": null, "members": [], "status": [d] }`、終了1。

### 4.12 `store ... --json`
setup/register: `{ "store": {id, root, metadata_path?}, "registry": {path, registered, already_registered}, "git": {is_repository, initialized, committed}, "created_files": [], "status": [] }`。unregister/remove: `{ "store", "registry": {path, removed}, "files": {deleted, deleted_path, left_on_disk}, "status": [] }`。list: `{ "stores": [{id, root}], "status": [] }`。doctor: `{ "stores": [ { id, root, metadata_path?, openspec_root: {...healthy, status}, metadata: {present, valid, id?, remote}, git: {is_repository, has_commits, has_uncommitted_changes, has_remote, origin_url}, status } ], "status": [] }`（`null`は不明・未検査）。状態の確認結果を返した場合の終了コードは 0 です。失敗時には該当する値を null として終了コード 1 を返します。プロンプトでキャンセルした場合は 130 です。

### 4.13 `schemas --json` / `templates --json`
`schemas`: 成功時は素の配列 `[ {name, description, artifacts, source} ]` のままです。正規のルート選択優先順位で解決し、`--store <id>` を受け付けます。ルート選択に失敗した場合: `{ "schemas": [], "root": null, "status": [d] }`、終了コード1。`templates`: キー付きオブジェクト `{ "<artifactId>": {path, source} }`。引き続き cwd ベースであり、root/status キーはありません。

## 5. 終了コードの仕様

| 状況 | 終了 | 標準出力 |
|---|---|---|
| 成功（doctor / context / store doctor の状態の確認結果を含む） | 0 | ペイロード |
| `--json` モードでのコマンドの失敗 | 1 | `status: [d]` とコマンドごとに定めた失敗時の値を含む JSON 文書 1 つ |
| 失敗した項目のある `validate` | 1 | 完全なレポート |
| 確認プロンプトでのキャンセル（`store` グループ、テキストモード） | 130 | 標準エラー出力のみ |

## 6. 診断コードカタログ

### 解決
`no_openspec_root`、`no_root_with_registered_stores`、`no_registered_stores`、`unknown_store`、`store_identity_mismatch`、`unhealthy_store_root`、`store_path_not_supported`、`invalid_store_pointer`、`initiative_option_removed`、`areas_option_removed`;パススルー: `invalid_store_id`、`invalid_store_registry`、`invalid_store_metadata`。

### OpenSpec ルートの健全性 (エラー、修正なし)
`openspec_store_root_missing`、`openspec_store_root_not_directory`、`openspec_root_missing`、`openspec_root_not_directory`、`openspec_config_missing`、`openspec_config_not_file`、`openspec_specs_not_directory`、`openspec_changes_not_directory`、`openspec_archive_not_directory`。ストアのベータ版では、`openspec/specs/`、`openspec/changes/`、および `openspec/changes/archive/` が健全なルートに存在しない可能性があります。これらは存在する場合はヘルスエラーのみであり、ディレクトリには存在しません。

### レジストリ/アイデンティティ/状態を保存する
`invalid_store_id`、`invalid_store_registry`、`invalid_store_metadata`、`store_registry_busy`、`store_not_found`、`no_store_registry`、`store_registry_changed`、`store_metadata_missing`、`store_metadata_id_mismatch`、`store_metadata_invalid`、`store_id_conflict`、`store_path_conflict`、`store_already_registered` (情報)。

### ストアの設定・登録・削除
`store_setup_id_required`、`store_setup_path_required`、`store_setup_path_not_directory`、`store_setup_inside_git_repo`、`store_setup_non_empty_directory`、`store_setup_cancelled`、`store_path_required`、`store_path_missing`、`store_path_not_directory`、`store_root_pointer_declared`、`store_register_root_unhealthy`、`store_register_identity_confirmation_required`、`store_register_cancelled`、`store_remote_empty`、 `store_remote_requires_hand_edit`、`store_remove_confirmation_required`、`store_remove_cancelled`、`store_remove_path_not_directory`、`store_remove_metadata_missing`、`store_remove_contains_registered_store`、`store_root_missing` (削除時の警告、ドクターのエラー)、`store_root_not_directory`。

### Storeのgit
`store_git_init_failed`、`store_git_identity_missing`、`store_git_commit_failed`、`store_git_no_commits`（警告）、`store_clone_fragile_directories`（警告）、`store_remote_divergence`（情報、doctor）、`store_checkout_drift`（情報、doctor）。

### 参考文献 (警告)
`reference_invalid_id`、`reference_registry_unreadable`、`reference_unresolved`、`reference_root_unhealthy`、`reference_index_truncated`。

### 関係 (警告; 医師; コンテキストはレジストリの 1 つだけを保持します)
`relationship_registry_unreadable`、`root_pointer_ignored`、`root_pointer_invalid`、`pointer_declarations_inert`。

### アーカイブ (JSON モード)
`archive_change_name_required`、`archive_change_not_found`、`archive_change_symlink`、`archive_validation_failed`、`archive_confirmation_required`、`archive_tasks_incomplete`、`archive_spec_update_failed`、`archive_spec_validation_failed`、`archive_target_exists`、`archive_retirement_cleanup_failed`、`archive_error`。

### コンテキストの書き込み
`context_file_exists`、`context_output_dir_missing`。

### フォールバック
`doctor_failed`、`context_failed`、`store_error`、`change_error`、`archive_error`。

## 既知の不一致

最終監査で以下の不一致が見つかりました。公開済みのキー名を変更するかどうかは、今回のリリース後に判断します。

1. ~~`--json` モードでは、一部の失敗パスが JSON ドキュメントを出さず、標準エラー出力だけを返していました。~~ 最終監査時の一連のテストで修正済みです。`show` / `validate` の不明・曖昧な項目は `{status:[{code: unknown_item | ambiguous_item, ...}]}` を出力します。`instructions` / `list` / `show` / `validate` / `status` ルートのエラーは、JSON 対応の失敗ヘルパー（コマンドごとの null 形状 + `status`）を経由します。`store <unknown subcommand> --json` は `{status:[{code: unknown_store_subcommand}]}` を出力します。`list` は、解決失敗時も `{changes|specs: [], root: null}` の null 形状を維持します。
2. `store_root_missing` の重大度は、上記のとおり状況によって異なります。削除時は警告、store doctor ではエラーです。
3. キーの表記はストア関連では snake_case、ワークフロー関連では camelCase です。`root.store_id` はすべてのコマンドで snake_case です。
4. src には共通の出力形式を定義する型宣言が 4 つあります。アーカイブの診断情報には `target` が含まれません。
5. `list --json` は、変更ごとに `status` キーを文字列列挙として再利用します。
6. `validate` 出力だけが `version` フィールドを含みます。
7. `templates` はルート選択を無視します（cwd ベース、`--store` なし）。
8. 非推奨の名詞形式 (`change`/`spec` サブコマンド) は、`root`/`status` なしでデータを共通形式で包まずに直接出力します。
