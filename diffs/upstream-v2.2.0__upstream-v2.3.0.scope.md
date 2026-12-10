# Scope (upstream-v2.2.0 → upstream-v2.3.0)

※ 唯一の進捗台帳。上から対象ファイルを必ず1件ずつ確認・作業・差分監査し、そのファイルの作業が完了した直後にだけ `- [ ]` を `- [x]` へ更新する。

2026-12-10 に対象62件を個別に照合した。依存関係の固定インストール、`pnpm build`、`pnpm lint`、`pnpm test` は成功。全体テストは6,680件成功、20件スキップ、失敗0件。旧公開版からの移行テストは別途19件すべて成功。

一時プロジェクトで Codex 向けの日本語スキル7個と参照ファイル2件を生成し、ライフサイクルの JSON 出力と厳密検証を確認した。リポジトリ全体の厳密検証は52件中45件成功。失敗7件の項目、警告レベル、要件位置は本家 v2.3.0 と一致した。

## docs

- [x] M CHANGELOG.md
- [x] M README.md
- [x] M docs-lab/Notes.md
- [x] M docs-lab/README.md
- [x] A docs-lab/community/index.md
- [x] M docs-lab/customize/schemas.md
- [x] M docs-lab/help/upgrade-to-2.md
- [x] M docs-lab/message-map.md
- [x] M docs-lab/reference/cli.md
- [x] M docs-lab/reference/skills.md
- [x] M docs-lab/sources.md
- [x] M docs-lab/start/installation.md
- [x] M docs-lab/start/quickstart.md
- [x] M docs/community.md
- [x] M docs/customization.md
- [x] M docs/installation.md

## OPSX スキル

- [x] M src/core/templates/workflows/apply-change.ts
- [x] M src/core/templates/workflows/archive-change.ts
- [x] M src/core/templates/workflows/bulk-archive-change.ts
- [x] A src/core/templates/workflows/create-checkpoint.ts
- [x] M src/core/templates/workflows/explore.ts
- [x] M src/core/templates/workflows/ff-change.ts
- [x] M src/core/templates/workflows/new-change.ts
- [x] M src/core/templates/workflows/onboard.ts
- [x] M src/core/templates/workflows/propose.ts
- [x] M src/core/templates/workflows/router.ts
- [x] M src/core/templates/workflows/store-selection.ts
- [x] M src/core/templates/workflows/update-change.ts
- [x] M src/core/templates/workflows/verify-change.ts
- [x] M skills/openspec-apply-change/SKILL.md
- [x] M skills/openspec-archive-change/SKILL.md
- [x] M skills/openspec-bulk-archive-change/SKILL.md
- [x] M skills/openspec-continue-change/SKILL.md
- [x] M skills/openspec-explore/SKILL.md
- [x] M skills/openspec-ff-change/SKILL.md
- [x] M skills/openspec-new-change/SKILL.md
- [x] M skills/openspec-onboard/SKILL.md
- [x] M skills/openspec-propose/SKILL.md
- [x] M skills/openspec-sync-specs/SKILL.md
- [x] M skills/openspec-update-change/SKILL.md
- [x] M skills/openspec-verify-change/SKILL.md
- [x] M skills/openspec/SKILL.md
- [x] M skills/openspec/references/answers.md
- [x] D skills/openspec/references/without-skills.md

## artifact engine

- [x] M src/core/specs-apply.ts

## init・オンボーディング

- [x] M src/core/project-config.ts
- [x] M src/core/update.ts

## CLI

- [x] M src/cli/index.ts
- [x] A src/commands/lifecycle.ts
- [x] M src/commands/validate.ts
- [x] M src/commands/workflow/instructions.ts
- [x] M src/commands/workflow/shared.ts
- [x] M src/core/completions/command-registry.ts

## その他

- [x] M .github/workflows/ci.yml
- [x] M .github/workflows/release-prepare.yml
- [x] M .github/workflows/security.yml
- [x] M flake.nix
- [x] M package.json
- [x] M pnpm-lock.yaml
- [x] M pnpm-workspace.yaml
- [x] A src/core/lifecycle.ts
- [x] M src/utils/change-utils.ts

## 翻訳対象外

A openspec/changes/archive/2026-11-27-add-apply-lifecycle-checkpoints/.openspec.yaml
A openspec/changes/archive/2026-11-27-add-apply-lifecycle-checkpoints/proposal.md
A openspec/changes/archive/2026-11-27-add-apply-lifecycle-checkpoints/specs/opsx-apply-skill/spec.md
A openspec/changes/archive/2026-11-27-add-apply-lifecycle-checkpoints/specs/opsx-verify-skill/spec.md
A openspec/changes/archive/2026-11-27-add-apply-lifecycle-checkpoints/tasks.md
A openspec/changes/archive/2026-11-27-add-create-archive-lifecycle-checkpoints/.openspec.yaml
A openspec/changes/archive/2026-11-27-add-create-archive-lifecycle-checkpoints/proposal.md
A openspec/changes/archive/2026-11-27-add-create-archive-lifecycle-checkpoints/specs/lifecycle-actions/spec.md
A openspec/changes/archive/2026-11-27-add-create-archive-lifecycle-checkpoints/specs/opsx-archive-skill/spec.md
A openspec/changes/archive/2026-11-27-add-create-archive-lifecycle-checkpoints/specs/opsx-bulk-archive-skill/spec.md
A openspec/changes/archive/2026-11-27-add-create-archive-lifecycle-checkpoints/specs/opsx-new-skill/spec.md
A openspec/changes/archive/2026-11-27-add-create-archive-lifecycle-checkpoints/specs/opsx-propose-skill/spec.md
A openspec/changes/archive/2026-11-27-add-create-archive-lifecycle-checkpoints/tasks.md
A openspec/changes/archive/2026-11-27-add-lifecycle-actions/.openspec.yaml
A openspec/changes/archive/2026-11-27-add-lifecycle-actions/design.md
A openspec/changes/archive/2026-11-27-add-lifecycle-actions/proposal.md
A openspec/changes/archive/2026-11-27-add-lifecycle-actions/specs/lifecycle-actions/spec.md
A openspec/changes/archive/2026-11-27-add-lifecycle-actions/tasks.md
A openspec/changes/archive/2026-11-30-add-create-completed-checkpoint/.openspec.yaml
A openspec/changes/archive/2026-11-30-add-create-completed-checkpoint/design.md
A openspec/changes/archive/2026-11-30-add-create-completed-checkpoint/proposal.md
A openspec/changes/archive/2026-11-30-add-create-completed-checkpoint/specs/lifecycle-actions/spec.md
A openspec/changes/archive/2026-11-30-add-create-completed-checkpoint/specs/opsx-archive-skill/spec.md
A openspec/changes/archive/2026-11-30-add-create-completed-checkpoint/specs/opsx-new-skill/spec.md
A openspec/changes/archive/2026-11-30-add-create-completed-checkpoint/specs/opsx-onboard-skill/spec.md
A openspec/changes/archive/2026-11-30-add-create-completed-checkpoint/specs/opsx-propose-skill/spec.md
A openspec/changes/archive/2026-11-30-add-create-completed-checkpoint/tasks.md
A openspec/changes/remove-skill-cli-fallbacks/.openspec.yaml
A openspec/changes/remove-skill-cli-fallbacks/proposal.md
A openspec/changes/remove-skill-cli-fallbacks/specs/openspec-router-skill/spec.md
A openspec/changes/remove-skill-cli-fallbacks/specs/opsx-onboard-skill/spec.md
A openspec/changes/remove-skill-cli-fallbacks/tasks.md
A openspec/specs/lifecycle-actions/spec.md
M openspec/specs/opsx-apply-skill/spec.md
M openspec/specs/opsx-archive-skill/spec.md
M openspec/specs/opsx-bulk-archive-skill/spec.md
A openspec/specs/opsx-new-skill/spec.md
M openspec/specs/opsx-onboard-skill/spec.md
A openspec/specs/opsx-propose-skill/spec.md
M openspec/specs/opsx-update-skill/spec.md
M openspec/specs/opsx-verify-skill/spec.md
M test/cli-e2e/basic.test.ts
A test/commands/lifecycle.test.ts
M test/commands/profile-handoffs.test.ts
M test/commands/store-git.test.ts
M test/commands/store-references.test.ts
M test/commands/store-remote.test.ts
M test/commands/store-root-selection.test.ts
M test/commands/store.test.ts
M test/commands/workset.test.ts
M test/core/completions/command-registry.test.ts
M test/core/global-skills.test.ts
M test/core/init.test.ts
A test/core/lifecycle.test.ts
M test/core/router-skill.test.ts
A test/core/templates/apply-lifecycle-checkpoints.test.ts
M test/core/templates/archive-existing-target.test.ts
A test/core/templates/create-archive-lifecycle-checkpoints.test.ts
M test/core/templates/explore.test.ts
M test/core/templates/propose.test.ts
M test/core/templates/skill-templates-parity.test.ts
M test/core/templates/update-change.test.ts
M test/package-install-scripts.test.ts
M test/upgrade-to-2-docs-claims.test.ts
M test/utils/change-utils.test.ts
M website/docs.sync.config.mjs
M website/package.json
M website/pnpm-lock.yaml
