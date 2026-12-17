import { createHash } from 'node:crypto';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe, expect, it } from 'vitest';

import {
  type SkillTemplate,
  getApplyChangeSkillTemplate,
  getArchiveChangeSkillTemplate,
  getBulkArchiveChangeSkillTemplate,
  getContinueChangeSkillTemplate,
  getExploreSkillTemplate,
  getFeedbackSkillTemplate,
  getFfChangeSkillTemplate,
  getNewChangeSkillTemplate,
  getOnboardSkillTemplate,
  getOpsxApplyCommandTemplate,
  getOpsxArchiveCommandTemplate,
  getOpsxBulkArchiveCommandTemplate,
  getOpsxContinueCommandTemplate,
  getOpsxExploreCommandTemplate,
  getOpsxFfCommandTemplate,
  getOpsxNewCommandTemplate,
  getOpsxOnboardCommandTemplate,
  getOpsxSyncCommandTemplate,
  getOpsxProposeCommandTemplate,
  getOpsxProposeSkillTemplate,
  getOpsxUpdateCommandTemplate,
  getRouterSkillTemplate,
  getOpsxVerifyCommandTemplate,
  getSyncSpecsSkillTemplate,
  getUpdateChangeSkillTemplate,
  getVerifyChangeSkillTemplate,
} from '../../../src/core/templates/skill-templates.js';
import {
  generateSkillContent,
  generateSkillFiles,
  getSkillTemplates,
} from '../../../src/core/shared/skill-generation.js';
import { STORE_SELECTION_GUIDANCE } from '../../../src/core/templates/workflows/store-selection.js';
import { parseSchema } from '../../../src/core/artifact-graph/schema.js';

/**
 * The title `spec-driven` gives each artifact, read from the packaged templates
 * so guidance and template cannot drift apart.
 */
function specDrivenTitles(): Record<string, string> {
  const schemaDir = path.join(__dirname, '..', '..', '..', 'schemas', 'spec-driven');
  const schema = parseSchema(fs.readFileSync(path.join(schemaDir, 'schema.yaml'), 'utf-8'));

  return Object.fromEntries(
    schema.artifacts.map((artifact) => [
      artifact.id,
      fs
        .readFileSync(path.join(schemaDir, 'templates', artifact.template), 'utf-8')
        .replace(/\r\n?/g, '\n')
        .split('\n')[0],
    ])
  );
}

const EXPECTED_FUNCTION_HASHES: Record<string, string> = {
  getExploreSkillTemplate: 'ce3a68d11dab6bf7f21c8155bea8cd35ac3bc6c5b2ae88116cbe9067bc7c3547',
  getNewChangeSkillTemplate: '122a724d079ed675dcabd18e0567a066b493644919831bf26535cdf5d40f66b8',
  getContinueChangeSkillTemplate: '87bad1dba12f4bd4e13a99e8d8336c93efcc100f56358a3fecee7245260e2297',
  getApplyChangeSkillTemplate: '29a8fa162d29ab5df07eb7e22740f2ad5d2e762bbb5327fbcf1d5c31d7f9d247',
  getFfChangeSkillTemplate: '509870cc03f798642efc16da3f4ed17bb8e6a3de9900f717ed54758182fd60de',
  getSyncSpecsSkillTemplate: '011f2f637ed983f17145a214033bd806103ae387c0894875035811e95ee95307',
  getOnboardSkillTemplate: 'e1305a10c022a3540c9df04364dbae21615875f16dfdbc3b71d1bbd370e78998',
  getOpsxExploreCommandTemplate: '312bd374037468c2559b45b0afdbc2727d850183a673f751fa481e6fe469e473',
  getOpsxNewCommandTemplate: '3a53147ede3103b1633326bb72ac9705f89943c082655ec3a7f675acab3f83c7',
  getOpsxContinueCommandTemplate: '0fca3e0bea69422083b478ddef760c286f31a0925eca4833d5639075a051e852',
  getOpsxApplyCommandTemplate: '126b1a1251189a038c7dbe7b2690904cdb0eb47d8a95eeaa960f463da7ebb242',
  getOpsxFfCommandTemplate: 'd1ebe2aad279c3df06dbc06fc4b0accfc0fa6d0b124627417fa9e050b7e7ef42',
  getArchiveChangeSkillTemplate: '4067e8f10c621e75b52644e016ae151ae95306425882326f5e9bd2ecd3ba5418',
  getBulkArchiveChangeSkillTemplate: 'e6363ccf5e3dbc6f7f7af122d31d716c447532a50d27503d3e0119a5f4eb3423',
  getOpsxSyncCommandTemplate: '8f8cf061786152d660e096cfafce16cf96cd56eaaa836375085f758669675f83',
  getVerifyChangeSkillTemplate: '00dc32d73a4b75f4a73c64dfbe2107dd92b48653eb26bb09effb61295ca5a275',
  getOpsxArchiveCommandTemplate: 'cf711f9a1f5ee4e786f28c9f2ef7931ffc6adc3ee4d2c6f300d5bc859f73f9f3',
  getOpsxOnboardCommandTemplate: '406e70453b377647a5e9c1c7eaa465774ebfd3c51175d24e8d174cf6ee133979',
  getOpsxBulkArchiveCommandTemplate: '93201344008bfcc9428adf4b8d6a883d22469c545958da4351287ed98e40c935',
  getOpsxVerifyCommandTemplate: 'c59b4f54901b5f068647ea52b42fd17867f5d0c1fcff2c0d7219b7e92e504022',
  getOpsxProposeSkillTemplate: '37fbe1c8200a182510c917663d9c2749b8531c974202ac909b3f5bcda165599c',
  getOpsxProposeCommandTemplate: 'f07dd7f12dd9e2e1850929fa17c2b1d2f2919dc65bca742fddffa784fcb0aacd',
  getFeedbackSkillTemplate: 'b30b6cf2cd5705c906078d3831fe7fffed8739652da757938ad84f82755a58fd',
  getUpdateChangeSkillTemplate: '3117d1bf99d19621d681fac0be193568e14ee84288f312e4bfe92dfd2c8e1d5b',
  getOpsxUpdateCommandTemplate: '5d1a8cd727c4cf03e60bb7f2a0d6aeedc515180a34bf179657a0af72b19e2a00',
};

const EXPECTED_GENERATED_SKILL_CONTENT_HASHES: Record<string, string> = {
  'openspec-explore': '3ec9c0d6ea629ecdc6e4d72282f422626e81422b35adbf922e72715963bf8543',
  'openspec-new-change': '639de933c1d393ba6a323dd9a24f566068db2df85f10c895ab3fdc3a444b9b4e',
  'openspec-continue-change': '19fc9b89c0a0c74b7c335db590fc3625cae1542a3725d989a8c73b84d1cb351b',
  'openspec-apply-change': '3a59de9719389c7017026d3185b269fc751611e5ddb8b89d18d09870ce5de56e',
  'openspec-ff-change': 'fa73f74bc4a465c3396793591fccfe56df8ad307f73e0205f66dac4258fd5cb9',
  'openspec-sync-specs': '404e9807fb78cf91ad37a5b803acee4c22d1c408f75032e94e168b064158b43b',
  'openspec-archive-change': '25faa8b5d3726731790744ef820dc553a0c187b807674769372dc5a1d8e7d3ed',
  'openspec-bulk-archive-change': '108aee240e67ee4874b98affbcad9aa303815f37d5cc018904256c8d171ad075',
  'openspec-verify-change': '07908311aeebf33ef8e10d58e65d2544f774f0e2a3acacd60744029a401c08a7',
  'openspec-onboard': '3ae94287b240e9c5e935efa69f67dd889a415b3d391ce9072778e148018929a9',
  'openspec-propose': '48d23c2a9c65a17773b263889195204febf39753ac5ba65dd5c692c5b6f61be6',
  'openspec-update-change': '15d2be75b6345712542e123c83f07b5be82a3cac710acb07aa67baeb02593edd',
  'openspec': 'd1516924fbaf79cdc3c12b1fb7031315bcd9db79246b2c37f122f009735b345c',
};

// Intentionally excludes getFeedbackSkillTemplate: this list only models templates
// deployed via generateSkillContent, while feedback is covered in function payload parity.
const GENERATED_SKILL_FACTORIES: Array<[string, () => SkillTemplate]> = [
  ['openspec-explore', getExploreSkillTemplate],
  ['openspec-new-change', getNewChangeSkillTemplate],
  ['openspec-continue-change', getContinueChangeSkillTemplate],
  ['openspec-apply-change', getApplyChangeSkillTemplate],
  ['openspec-ff-change', getFfChangeSkillTemplate],
  ['openspec-sync-specs', getSyncSpecsSkillTemplate],
  ['openspec-archive-change', getArchiveChangeSkillTemplate],
  ['openspec-bulk-archive-change', getBulkArchiveChangeSkillTemplate],
  ['openspec-verify-change', getVerifyChangeSkillTemplate],
  ['openspec-onboard', getOnboardSkillTemplate],
  ['openspec-propose', getOpsxProposeSkillTemplate],
  ['openspec-update-change', getUpdateChangeSkillTemplate],
  ['openspec', getRouterSkillTemplate],
];

function stableStringify(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(',')}]`;
  }

  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, item]) => `${JSON.stringify(key)}:${stableStringify(item)}`);

    return `{${entries.join(',')}}`;
  }

  return JSON.stringify(value);
}

function hash(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

describe('skill templates split parity', () => {
  it('preserves all template function payloads exactly', () => {
    const functionFactories: Record<string, () => unknown> = {
      getExploreSkillTemplate,
      getNewChangeSkillTemplate,
      getContinueChangeSkillTemplate,
      getApplyChangeSkillTemplate,
      getFfChangeSkillTemplate,
      getSyncSpecsSkillTemplate,
      getOnboardSkillTemplate,
      getOpsxExploreCommandTemplate,
      getOpsxNewCommandTemplate,
      getOpsxContinueCommandTemplate,
      getOpsxApplyCommandTemplate,
      getOpsxFfCommandTemplate,
      getArchiveChangeSkillTemplate,
      getBulkArchiveChangeSkillTemplate,
      getOpsxSyncCommandTemplate,
      getVerifyChangeSkillTemplate,
      getOpsxArchiveCommandTemplate,
      getOpsxOnboardCommandTemplate,
      getOpsxBulkArchiveCommandTemplate,
      getOpsxVerifyCommandTemplate,
      getOpsxProposeSkillTemplate,
      getOpsxProposeCommandTemplate,
      getFeedbackSkillTemplate,
      getUpdateChangeSkillTemplate,
      getOpsxUpdateCommandTemplate,
    };

    const actualHashes = Object.fromEntries(
      Object.entries(functionFactories).map(([name, fn]) => [name, hash(stableStringify(fn()))])
    );

    expect(actualHashes).toEqual(EXPECTED_FUNCTION_HASHES);
  });

  it('preserves generated skill file content exactly', () => {
    const actualHashes = Object.fromEntries(
      GENERATED_SKILL_FACTORIES.map(([dirName, createTemplate]) => [
        dirName,
        // SKILL.md records a digest of the skill's references, so this covers them too.
        hash(generateSkillFiles(createTemplate(), 'PARITY-BASELINE').get('SKILL.md')!),
      ])
    );

    expect(actualHashes).toEqual(EXPECTED_GENERATED_SKILL_CONTENT_HASHES);
  });

  // The assertion above only compares the skills this file already lists, so a
  // workflow added to getSkillTemplates() but never pinned here would ship with
  // no golden hash and nothing would fail. Pin the registry itself.
  it('pins every skill the production registry deploys', () => {
    const pinned = GENERATED_SKILL_FACTORIES.map(([dirName]) => dirName).sort();
    const deployed = getSkillTemplates().map(({ dirName }) => dirName).sort();

    expect(pinned, 'add the new skill to GENERATED_SKILL_FACTORIES and EXPECTED_GENERATED_SKILL_CONTENT_HASHES').toEqual(deployed);
  });

  // Iterating the production registries (not a local list) means a newly
  // added workflow is covered automatically; the full-constant containment
  // check fails if any template's interpolation drifts.
  it('teaches store selection in every deployed skill template', () => {
    // The router only reads, and names `--store` on the commands it runs.
    for (const { template, dirName } of getSkillTemplates().filter(({ workflowId }) => workflowId !== 'router')) {
      const content = generateSkillContent(template, 'PARITY-BASELINE');
      expect(content, dirName).toContain(STORE_SELECTION_GUIDANCE);
    }
  });

  // Auto-approve the OpenSpec CLI: every generated skill carries
  // `allowed-tools: Bash(openspec:*)` so agents that honor it stop prompting
  // on each `openspec` call. Iterating the registry covers new skills too.
  it('pre-approves the openspec CLI via allowed-tools in every deployed skill', () => {
    for (const { template, dirName } of getSkillTemplates()) {
      const content = generateSkillContent(template, 'PARITY-BASELINE');
      expect(content, dirName).toContain('allowed-tools: Bash(openspec:*)');
    }
  });

  // Guidance that tells an agent to run `openspec archive` has to pass
  // --yes: the agent cannot answer the confirmation prompts from a tool
  // call, so the bare command aborts (#1479). A golden hash proves the
  // generated file matches its source, never that the source is right, so
  // pin the flag itself.
  it('passes --yes wherever it tells an agent to run openspec archive (#1479)', () => {
    // Sweep the whole corpus, not just the one template that has such an
    // invocation today: the point is to catch the next one.
    const corpus: Array<[string, string]> = getSkillTemplates().map(
      ({ dirName, template }) => [dirName, template.instructions] as [string, string]
    );

    // Only runnable invocations count: prose that merely names the command
    // ("same rule as `openspec archive`") has nothing to confirm, and it is
    // always mid-sentence, so requiring the command to open the line
    // separates the two. Everything a runnable line may legitimately carry in
    // front of the command is allowed, because each of these hid an
    // invocation from an earlier, stricter version of this check: indentation,
    // a list marker, a shell prompt, and a global flag between `openspec` and
    // `archive`. Tokenised rather than pattern-matched - the regex this
    // replaces needed nested quantifiers to accept the flags, which is a ReDoS
    // shape even in a test.
    function archiveInvocations(text: string): string[] {
      return text.split('\n').filter((line) => {
        const bare = line
          .trimStart()
          .replace(/^(?:[-*+]|\d+\.)[ \t]+/, '')
          .replace(/^\$[ \t]+/, '');
        const tokens = bare.split(/\s+/).filter(Boolean);
        if (tokens[0] !== 'openspec') return false;
        const archiveAt = tokens.indexOf('archive');
        if (archiveAt < 1) return false;
        // Anything between `openspec` and `archive` has to be a global flag or
        // one's value, or this is a different subcommand that merely mentions
        // the word (`openspec list archive`).
        return tokens
          .slice(1, archiveAt)
          .every((token, i, before) => token.startsWith('-') || !!before[i - 1]?.startsWith('-'));
      });
    }

    let total = 0;
    for (const [id, text] of corpus) {
      const invocations = archiveInvocations(text);
      total += invocations.length;
      for (const invocation of invocations) {
        expect(invocation.trim(), id).toContain('--yes');
      }
    }

    // No template runs `openspec archive`: skills archive through the archive
    // workflow. Check the sweep on a sample so it can't pass vacuously.
    expect(total).toBe(0);
    expect(archiveInvocations('  - $ openspec --no-color archive "x"')).toHaveLength(1);
  });
});

describe('workflow guidance matches the packaged templates (#1138)', () => {
  // Onboard drafts each artifact in the conversation and then saves what it
  // drafted, so a preview missing the template's title writes an untitled file
  // no matter what the template says.
  it('shows every artifact title in the onboarding walkthrough', () => {
    const titles = specDrivenTitles();
    const text = getOnboardSkillTemplate().instructions;

    for (const artifactId of ['proposal', 'specs', 'design', 'tasks']) {
      expect(text, artifactId).toContain(`\n${titles[artifactId]}\n`);
    }
  });
});

it('日本語の検証指示で未対応シナリオへの警告と部分検証を維持する', () => {
    for (const content of [
      getVerifyChangeSkillTemplate().instructions,
      getOpsxVerifyCommandTemplate().content,
    ]) {
      expect(content).toContain('シナリオが実装・テストでカバーされていない場合:');
      expect(content).toContain('警告を追加: 「シナリオはカバーされていません:');
      expect(content).toContain('適用対象のチェックで使える証拠がタスクだけなら、タスクの完了だけを検証します。');
      expect(content).toContain('### Requirement:');
      expect(content).toContain('#### Scenario:');
      expect(content).not.toMatch(/[\u200b\ufffd]/);
    }
  });

it('keeps OpenSpec structural tokens intact in verify guidance', () => {
    const variants: Array<[string, string]> = [
      ['verify skill', generateSkillContent(getVerifyChangeSkillTemplate(), 'PARITY-BASELINE')],
      ['verify command', getOpsxVerifyCommandTemplate().content],
    ];

    for (const [label, content] of variants) {
      expect(content, label).toContain('`### Requirement:`');
      expect(content, label).toContain('`#### Scenario:`');
      expect(content, label).not.toContain('### 要件:');
      expect(content, label).not.toContain('#### シナリオ:');
    }
  });
