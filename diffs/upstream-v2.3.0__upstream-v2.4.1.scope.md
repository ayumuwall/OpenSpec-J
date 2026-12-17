# Scope (upstream-v2.3.0 → upstream-v2.4.1)

※ 唯一の進捗台帳。上から対象ファイルを必ず1件ずつ確認・作業・差分監査し、そのファイルの作業が完了した直後にだけ `- [ ]` を `- [x]` へ更新する。

## docs

- [x] M CHANGELOG.md
- [x] M docs-lab/README.md
- [x] A docs-lab/customize/lifecycle-actions.md
- [x] M docs-lab/customize/overview.md
- [x] A docs-lab/customize/presets.md
- [x] M docs-lab/customize/project-config.md
- [x] A docs-lab/diagrams/lifecycle-action-model.svg
- [x] A docs-lab/diagrams/lifecycle-instruction-delivery.svg
- [x] A docs-lab/guides/presets.md
- [x] M docs-lab/message-map.md
- [x] M docs-lab/multi-repo/stores.md
- [x] M docs-lab/reference/cli.md
- [x] M docs-lab/reference/configuration/change-metadata.md
- [x] M docs-lab/reference/configuration/config-yaml.md
- [x] M docs-lab/reference/configuration/index.md
- [x] M docs-lab/reference/glossary.md
- [x] M docs-lab/start/installation.md
- [x] M docs-lab/start/setup.md
- [x] M docs/cli.md
- [x] M docs/stores-beta/user-guide.md
- [x] M docs/team-workflow.md

## OPSX スキル

- [x] M src/core/templates/workflows/explore.ts
- [x] A src/core/templates/workflows/project-config.ts
- [x] M src/core/templates/workflows/project-root.ts
- [x] M src/core/templates/workflows/router.ts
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
- [x] A skills/openspec/references/project-config.md

## artifact engine

- [x] M src/core/artifact-graph/index.ts
- [x] M src/core/artifact-graph/instruction-loader.ts
- [x] M src/core/artifact-graph/resolver.ts

## init・オンボーディング

- [x] A src/core/global-skill-changes.ts
- [x] M src/core/global-skills.ts
- [x] M src/core/init.ts
- [x] M src/core/project-config.ts
- [x] M src/core/project-skills-scope.ts
- [x] M src/core/skill-installer.ts
- [x] M src/core/update-plan.ts
- [x] M src/core/update.ts

## CLI

- [x] M src/cli/commands/config.ts
- [x] A src/cli/commands/preset.ts
- [x] M src/cli/commands/store.ts
- [x] M src/cli/index.ts
- [x] M src/commands/change.ts
- [x] A src/commands/config-read.ts
- [x] M src/commands/config.ts
- [x] M src/commands/doctor.ts
- [x] M src/commands/lifecycle.ts
- [x] A src/commands/preset.ts
- [x] M src/commands/store.ts
- [x] M src/commands/validate.ts
- [x] M src/commands/workflow/instructions.ts
- [x] M src/commands/workflow/new-change.ts
- [x] M src/commands/workflow/shared.ts
- [x] M src/commands/workflow/status.ts
- [x] M src/core/completions/command-registry.ts

## その他

- [x] M .agents/skills/release-openspec/SKILL.md
- [x] M .github/workflows/README.md
- [x] M .github/workflows/binaries.yml
- [x] M .github/workflows/ci.yml
- [x] M .github/workflows/release-prepare.yml
- [x] M flake.nix
- [x] M package.json
- [x] M pnpm-lock.yaml
- [x] M pnpm-workspace.yaml
- [x] M scripts/binary/e2e.sh
- [x] A scripts/binary/serve.mjs
- [x] A scripts/ci/classify-changes.mjs
- [x] A scripts/ci/tree-already-passed.mjs
- [x] M src/core/archive.ts
- [x] M src/core/change-metadata/schema.ts
- [x] M src/core/config-schema.ts
- [x] A src/core/config-values.ts
- [x] M src/core/file-state.ts
- [x] M src/core/lifecycle.ts
- [x] A src/core/presets/add.ts
- [x] A src/core/presets/check.ts
- [x] A src/core/presets/download.ts
- [x] A src/core/presets/edit-yaml.ts
- [x] A src/core/presets/errors.ts
- [x] A src/core/presets/extract.ts
- [x] A src/core/presets/git.ts
- [x] A src/core/presets/links.ts
- [x] A src/core/presets/preset.ts
- [x] A src/core/presets/project.ts
- [x] A src/core/presets/settings.ts
- [x] A src/core/presets/update.ts
- [x] M src/core/relationship-health.ts
- [x] M src/core/root-selection.ts
- [x] A src/core/store/bind.ts
- [x] A src/core/store/binding.ts
- [x] M src/core/validation/validator.ts
- [x] M src/utils/change-metadata.ts
- [x] M src/utils/change-utils.ts
- [x] M src/utils/nested-change.ts
- [x] M src/utils/task-progress.ts
- [x] M vitest.config.ts

## 翻訳対象外

A openspec/changes/add-presets/.openspec.yaml
A openspec/changes/add-presets/design.md
A openspec/changes/add-presets/proposal.md
A openspec/changes/add-presets/specs/cli-archive-instructions/spec.md
A openspec/changes/add-presets/specs/cli-artifact-workflow/spec.md
A openspec/changes/add-presets/specs/cli-preset/spec.md
A openspec/changes/add-presets/specs/context-injection/spec.md
A openspec/changes/add-presets/specs/lifecycle-actions/spec.md
A openspec/changes/add-presets/specs/operation-guidance/spec.md
A openspec/changes/add-presets/specs/preset-collections/spec.md
A openspec/changes/add-presets/specs/preset-installation/spec.md
A openspec/changes/add-presets/specs/presets/spec.md
A openspec/changes/add-presets/specs/rules-injection/spec.md
A openspec/changes/add-presets/specs/schema-resolution/spec.md
A openspec/changes/add-presets/tasks.md
A openspec/changes/archive/2026-12-10-add-dedicated-store-checkouts/.openspec.yaml
A openspec/changes/archive/2026-12-10-add-dedicated-store-checkouts/design.md
A openspec/changes/archive/2026-12-10-add-dedicated-store-checkouts/proposal.md
A openspec/changes/archive/2026-12-10-add-dedicated-store-checkouts/specs/cli-init/spec.md
A openspec/changes/archive/2026-12-10-add-dedicated-store-checkouts/specs/store-checkout-binding/spec.md
A openspec/changes/archive/2026-12-10-add-dedicated-store-checkouts/tasks.md
M openspec/changes/install-skills-globally/specs/cli-update/spec.md
M openspec/specs/cli-init/spec.md
M openspec/specs/cli-update/spec.md
A openspec/specs/store-checkout-binding/spec.md
D test/apply-docs-claims.test.ts
A test/ci-classify-changes.test.ts
M test/ci-docs-only.test.ts
A test/ci-merge-queue.test.ts
A test/ci-test-shards.test.ts
A test/cli-e2e/presets.test.ts
M test/cli-e2e/startup-modules.test.ts
M test/cli-e2e/update-dry-run.test.ts
M test/commands/declared-store-fallback.test.ts
A test/commands/dedicated-store-checkout.test.ts
M test/commands/lifecycle.test.ts
A test/commands/preset-add.test.ts
A test/commands/preset-downloads.test.ts
A test/commands/preset-extract.test.ts
A test/commands/preset-settings.test.ts
A test/commands/preset-update.test.ts
A test/commands/presets.test.ts
M test/commands/store.test.ts
M test/core/available-tools.test.ts
D test/core/command-generation/adapters.test.ts
D test/core/command-generation/generator.test.ts
D test/core/command-generation/invocation.test.ts
D test/core/command-generation/registry.test.ts
D test/core/command-generation/types.test.ts
D test/core/command-generation/yaml.test.ts
M test/core/completions/command-registry.test.ts
M test/core/global-skills.test.ts
M test/core/init.test.ts
A test/core/presets/download.test.ts
A test/core/presets/edit-yaml.test.ts
A test/core/presets/git.test.ts
A test/core/presets/links.test.ts
A test/core/presets/preset.test.ts
M test/core/profile-sync-drift.test.ts
M test/core/profiles.test.ts
M test/core/project-skills-scope.test.ts
M test/core/released-output-sweep.test.ts
M test/core/root-selection.test.ts
M test/core/router-skill.test.ts
D test/core/shared-ide-restart.test.ts
D test/core/shared/profile-workflow-references.test.ts
M test/core/shared/skill-generation.test.ts
D test/core/shared/skill-paths.test.ts
M test/core/shared/tool-detection.test.ts
A test/core/store/dedicated-checkout.test.ts
D test/core/templates/apply-defer-guardrail.test.ts
D test/core/templates/apply-lifecycle-checkpoints.test.ts
D test/core/templates/archive-existing-target.test.ts
M test/core/templates/archive-task-progress.test.ts
D test/core/templates/bulk-archive-existing-target.test.ts
D test/core/templates/create-archive-lifecycle-checkpoints.test.ts
M test/core/templates/explore.test.ts
D test/core/templates/glob-path-bounding.test.ts
D test/core/templates/list-json-contract.test.ts
M test/core/templates/main-spec-paths.test.ts
M test/core/templates/one-text-per-skill.test.ts
M test/core/templates/project-root-guard.test.ts
M test/core/templates/propose.test.ts
M test/core/templates/requirement-length-guidance.test.ts
M test/core/templates/schema-docs-instruction-parity.test.ts
M test/core/templates/skill-templates-parity.test.ts
D test/core/templates/spec-inventory.test.ts
D test/core/templates/update-change.test.ts
D test/core/templates/verify-change-delta-operations.test.ts
D test/core/templates/verify-change.test.ts
M test/core/templates/workflow-verb-triggers.test.ts
A test/core/update-cli-asks.test.ts
A test/core/update-dry-run-asks.test.ts
M test/core/update.test.ts
D test/core/warp.test.ts
D test/explore-docs-claims.test.ts
A test/helpers/fake-git-host.ts
A test/helpers/fake-ssh.mjs
A test/helpers/presets.ts
D test/init-store-docs-claims.test.ts
A test/lifecycle-docs-claims.test.ts
M test/pnpm-workspace-config.test.ts
A test/presets-docs-claims.test.ts
M test/setup-docs-claims.test.ts
D test/skills-docs-claims.test.ts
M test/upgrade-to-2-docs-claims.test.ts
M test/utils/change-metadata.test.ts
M test/utils/command-references.test.ts
M test/utils/task-progress.test.ts
M website/.gitignore
M website/docs.sync.config.mjs
M website/scripts/sync-docs.mjs
