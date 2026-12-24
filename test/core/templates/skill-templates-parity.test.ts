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
import { EXPLORE_STORE_SELECTION } from '../../../src/core/templates/workflows/explore.js';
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
  getExploreSkillTemplate: 'b48e9b7b6b3ada9d29339dae820008cc9f4fc0e47d061b0b16b3c7a0fa983aa9',
  getNewChangeSkillTemplate: '8da2ccad2cfd46220708d64295583f26cc7577d7536cf068805084fbd499898e',
  getContinueChangeSkillTemplate: 'e154905f7f644d2b6259748a05f02b6719eaa8208945b2d864245506d92c4ebe',
  getApplyChangeSkillTemplate: '23e59c4f1ff75be6bdd61c5f2c7ce1f175c45883fc623558ee8fa2493367a23a',
  getFfChangeSkillTemplate: '152b0946da79cd2fbe6863e2087bb730c5e383b1a4786d47005fa243b83fcc59',
  getSyncSpecsSkillTemplate: 'f67b330aefa2b81360ca935c6eb8f212f136470c209487ed4d9b486e34c67dd3',
  getOnboardSkillTemplate: 'b9e00060b3ca5142d54943bc5f3ca6b3e7a3baf529cdbc72942ddbe7075c2f0b',
  getOpsxExploreCommandTemplate: '3560661f26cdbae352b379776b83e77a1c974a511e5df546d9e52a974f243c5f',
  getOpsxNewCommandTemplate: '3f1fd0602a1b60c16335995611da3f691f3f9047492400f44d9c68d9d8f3ed91',
  getOpsxContinueCommandTemplate: 'a2b44e2a16c7067ca6323a2bb83a6684812581385257b35b009d692577fda3bb',
  getOpsxApplyCommandTemplate: 'a8ecaaf18a66e029a7c8c1235b8d019c3a00babb23c284b77a7e2ffb0662a158',
  getOpsxFfCommandTemplate: '8a9a235d95971941affc51b1d02f995035f9f95df615318cf3f29cfc580f0d37',
  getArchiveChangeSkillTemplate: '048c5449931069056e48bb17300d6076bbb34d66e231ba4bd460b2b37268f40b',
  getBulkArchiveChangeSkillTemplate: 'fc52609732d304339fed55fb530edb5fff9c8f58859750ca1eba7ff277b02674',
  getOpsxSyncCommandTemplate: 'ffe0b709543f261bdd6a226bf4da3dba5c76bf27b14c78df71d60f7a59e300ce',
  getVerifyChangeSkillTemplate: '7c1d10c62e5b26f448c6287582948872315790f135b5f7f02d702ddb7529bc97',
  getOpsxArchiveCommandTemplate: '556f29142e23b3b960f2b37dd8571621a4188a614df9df551f6f367cdd3b14c5',
  getOpsxOnboardCommandTemplate: '7fd0e6c6153b46a3f946b90bd0c447de63bac8d4eb172c5c37655200f763be5b',
  getOpsxBulkArchiveCommandTemplate: 'd2c00eef8418ac533e494ca5f2b457116a72498d9eb5f8d81b311d2b4af0ca27',
  getOpsxVerifyCommandTemplate: 'b11a52954b6e6d7dc9964333fcdd14695cd350afebec2b2d80c0ae0c38491ca1',
  getOpsxProposeSkillTemplate: '69bb6fcaba58327768bd40e957f78f2d694bdf6a35a366d9c97bbbd3c5a10219',
  getOpsxProposeCommandTemplate: 'aed38248f4ab3acb278775ba37b5fb42b8c678775faa29f764ddc522e877d8ce',
  getFeedbackSkillTemplate: '9ee5947bddcf729cdf9d4923673a0cb03483e098c7c9c0b60ae722720c4fd18c',
  getUpdateChangeSkillTemplate: 'f8a415781155577770a65026b6dbc3162a9ec4fd12e6f727f2b58bb7e257ab77',
  getOpsxUpdateCommandTemplate: '1d8c446958b8d92b37c7535303ff36fe919c0f5890bad6fb752a4772bf3538a5',
};

const EXPECTED_GENERATED_SKILL_CONTENT_HASHES: Record<string, string> = {
  'openspec-explore': '348d8a679df50b583fafa356b671c41f7992c9da4cfaf59d5335334c024383be',
  'openspec-new-change': '18fc171632c78d07a2cad62c92e8b8a46059ff18824f484ff6e1db9bd3f51a7d',
  'openspec-continue-change': '8c08f4b984e268fbefafa2c128e44c87a5d5eaf241c9c145a430c1825b423e36',
  'openspec-apply-change': '2621f5d1c42ae0e0030e75a3105fd63e5e8c06c88d0359b7edcc858f19718cd5',
  'openspec-ff-change': '2fbcb21baea64e6024198d11d94f0d0af493b3549db9ef4031b0aff6cd399b91',
  'openspec-sync-specs': 'e205ee591b6878543e288a263f24d567f656e276742e3f8304a34088a221408d',
  'openspec-archive-change': 'ef97a200c9707353457a3d093e40b19ac25ac8e5f249ad19266ab6b0bf32df77',
  'openspec-bulk-archive-change': '029680cd863833614f8d70408d6cec94908e37b1e80747f73dd2a92ab96a7c52',
  'openspec-verify-change': '9ba49f7f1e82a468faa6647eb04d00c9ba6f620fdb71a1dbd84ae6442e0f75c3',
  'openspec-onboard': '6f698ba87f63104fd5a98c4b7ab64e99bd4e9299fb101890595cb1736d74ca73',
  'openspec-propose': '434716074797c6e139991310ec2a0cfdb267fb90bf7ae3d7f964c404344cd377',
  'openspec-update-change': '4f45c30fbd14c20d55e45a3083acb625e04ca31fad0c1799f2919be34c4a3845',
  'openspec': 'b8b4aa09d2285c13d9923bd893498162ca98cb048e9a4e4ea35ef851470ea0d9',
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
    // Explore states its own shorter store rule.
    for (const { template, dirName, workflowId } of getSkillTemplates().filter(({ workflowId }) => workflowId !== 'router')) {
      const content = generateSkillContent(template, 'PARITY-BASELINE');
      expect(content, dirName).toContain(
        workflowId === 'explore' ? EXPLORE_STORE_SELECTION : STORE_SELECTION_GUIDANCE
      );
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
