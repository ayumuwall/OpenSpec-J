import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { parse } from 'yaml';

import { FakeGitHost } from '../helpers/fake-git-host.js';
import { createOpenSpecRoot } from '../helpers/openspec-fixtures.js';
import { presetsYaml, writePreset } from '../helpers/presets.js';
import { runCLI, type RunCLIResult } from '../helpers/run-cli.js';
import { cleanupTempPath } from '../helpers/temp-cleanup.js';

const GONE = '3f9c2e1a7b5d4c0e9f8a1b2c3d4e5f6a7b8c9d0e';
const PRESET = 'schema: spec-driven\n';

describe('openspec preset add', { timeout: 30_000 }, () => {
  let tempDir: string;
  let root: string;
  let folder: string;
  let host: FakeGitHost;
  let repo: string;

  beforeEach(() => {
    tempDir = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'openspec-preset-add-')));
    root = path.join(tempDir, 'app');
    createOpenSpecRoot(root);
    folder = path.join(tempDir, 'presets');
    for (const name of ['strict-tdd', 'lightweight-tdd']) {
      writePreset(folder, name, PRESET);
    }
    host = new FakeGitHost(path.join(tempDir, 'host'));
    repo = host.url('acme/presets');
  });

  afterEach(() => cleanupTempPath(tempDir));

  const run = (args: string[], cwd = root): Promise<RunCLIResult> =>
    runCLI(args, {
      cwd,
      env: {
        ...host.env,
        XDG_DATA_HOME: path.join(tempDir, 'data'),
        XDG_CONFIG_HOME: path.join(tempDir, 'config'),
      },
    });
  const add = (...args: string[]) => run(['preset', 'add', ...args]);
  const commit = (files: Record<string, string> = {}, name = 'acme/presets') =>
    host.commit(name, {
      'presets/strict-tdd.yaml': PRESET,
      'presets/lightweight-tdd.yaml': PRESET,
      ...files,
    });
  const configPath = () => path.join(root, 'openspec', 'config.yaml');
  const config = () => fs.readFileSync(configPath(), 'utf-8');
  const configure = (text: string) => fs.writeFileSync(configPath(), text);
  const links = () => parse(config()).presets;

  const succeeds = async (...args: string[]): Promise<string> => {
    const result = await add(...args);
    expect(result.exitCode, result.stderr).toBe(0);
    const status = await run(['status', '--json']);
    expect(status.exitCode, status.stdout).toBe(0);
    return result.stdout;
  };
  /** Runs a command that must fail, and returns its error. */
  const fails = async (...args: string[]): Promise<string> => {
    const before = config();
    const result = await add(...args);
    expect(result.exitCode).toBe(1);
    expect(result.stdout).toBe('');
    expect(result.stderr).toMatch(/^(?:プリセット集 .*\n)?エラー: .*\n修正: /);
    expect(config()).toBe(before);
    return result.stderr;
  };

  describe('links presets', () => {
    it('from a repo, at its latest commit', async () => {
      commit();
      const sha = commit({ 'presets/strict-tdd.yaml': `${PRESET}context: Hi\n` });
      expect(await succeeds('strict-tdd', repo)).toContain(`${repo} のコミット ${sha} から strict-tdd をリンクしました。`);
      expect(links()).toEqual([{ repo, sha, use: ['strict-tdd'] }]);
    });

    it('from a local folder given as a relative path', async () => {
      // On Windows this is ..\presets, and config.yaml still gets ../../presets.
      await succeeds('strict-tdd', path.join('..', 'presets'));
      expect(links()).toEqual([{ path: '../../presets', use: ['strict-tdd'] }]);
    });

    it('from a relative path given in a subfolder, as its path from config.yaml', async () => {
      const subfolder = path.join(root, 'src');
      fs.mkdirSync(subfolder);
      const result = await run(['preset', 'add', 'strict-tdd', path.join('..', '..', 'presets')], subfolder);
      expect(result.exitCode, result.stderr).toBe(0);
      expect(links()).toEqual([{ path: '../../presets', use: ['strict-tdd'] }]);
      expect((await run(['status', '--json'])).exitCode).toBe(0);
    });

    it('from a folder that the project already links by a relative path', async () => {
      configure(presetsYaml([{ path: '../../presets', use: ['strict-tdd'] }]));
      await succeeds('lightweight-tdd', folder);
      expect(links()).toEqual([{ path: '../../presets', use: ['strict-tdd', 'lightweight-tdd'] }]);
    });

    it('from a local folder given as an absolute path', async () => {
      await succeeds('strict-tdd', folder + path.sep);
      expect(links()).toEqual([{ path: folder, use: ['strict-tdd'] }]);
    });

    it('when there are several', async () => {
      const output = await succeeds('strict-tdd', 'lightweight-tdd', path.join('..', 'presets'));
      expect(output).toContain(`${folder} から strict-tdd, lightweight-tdd をリンクしました。`);
      expect(links()).toEqual([{ path: '../../presets', use: ['strict-tdd', 'lightweight-tdd'] }]);
    });

    it('from a repo that the project already links, at the same commit', async () => {
      const sha = commit();
      configure(presetsYaml([{ repo, sha, use: ['strict-tdd'] }]));
      commit({ 'presets/strict-tdd.yaml': `${PRESET}context: Hi\n` });
      await succeeds('lightweight-tdd', repo.replace(/\.git$/, ''));
      expect(links()).toEqual([{ repo, sha, use: ['strict-tdd', 'lightweight-tdd'] }]);
    });

    it('from a folder that the project already links', async () => {
      configure(presetsYaml([{ path: folder, use: ['strict-tdd'] }]));
      await succeeds('lightweight-tdd', folder);
      expect(links()).toEqual([{ path: folder, use: ['strict-tdd', 'lightweight-tdd'] }]);
    });

    it('when the project has no config.yaml', async () => {
      fs.rmSync(configPath());
      await succeeds('strict-tdd', folder);
      expect(links()).toEqual([{ path: folder, use: ['strict-tdd'] }]);
    });

    it('and does nothing if they are already linked', async () => {
      await succeeds('strict-tdd', folder);
      const before = config();
      expect(await succeeds('strict-tdd', folder)).toBe(
        `${folder} からリンク済み: strict-tdd\n`
      );
      expect(config()).toBe(before);
    });

    it('at the top of config.yaml, and keeps the rest as it was', async () => {
      const before = `# Ours\nschema: spec-driven   # default\n\nrules:\n- oops\ncontext: >\n  folded\n  text\n# End\n`;
      configure(before);
      await succeeds('strict-tdd', folder);
      expect(config()).toMatch(/^presets:\n/);
      expect(config().endsWith(`\n\n${before}`)).toBe(true);
      expect(links()).toHaveLength(1);

      await succeeds('lightweight-tdd', folder);
      expect(config()).toMatch(/^presets:\n/);
      expect(config().endsWith(`\n\n${before}`)).toBe(true);
    });

    it('and keeps comments in the list', async () => {
      configure(
        `presets:\n  # Ours\n  - path: ${JSON.stringify(folder)} # local\n    use:\n      - strict-tdd # why\n`
      );
      await succeeds('lightweight-tdd', folder);
      for (const comment of ['# Ours', '# local', '# why']) {
        expect(config()).toContain(comment);
      }
    });
  });

  describe('says when new changes use something else', () => {
    it('if these are the first presets', async () => {
      configure('schema: spec-driven\n');
      expect(await succeeds('strict-tdd', 'lightweight-tdd', folder)).toContain(
        '新しい変更にはスキーマ spec-driven に代わってプリセット strict-tdd を使います。'
      );
    });

    it('but not if there were presets already', async () => {
      configure(presetsYaml([{ path: folder, use: ['strict-tdd'] }]));
      expect(await succeeds('lightweight-tdd', folder)).not.toContain('新しい変更には');
    });
  });

  describe('stops', () => {
    it.each([[[]], [['strict-tdd']]])('when it is given only %j', async (args) => {
      const error = await fails(...args);
      expect(error).toContain('プリセットを 1 つ以上指定し、続けてリンク元のリポジトリまたはパス');
      expect(error).toContain('openspec preset add <preset...> <repo-or-path>');
    });

    it.each([
      ['a path that does not exist', path.join('..', 'gone'), "このマシンのフォルダー"],
      ['a URL that is not HTTPS or SSH', 'http://github.com/acme/presets', 'https://github.com'],
      ['a URL with a password', 'https://user:s3cret@github.com/acme/presets', 'パスワード'],
    ])('on %s', async (_, where, expected) => {
      const error = await fails('strict-tdd', where);
      expect(error).toContain(expected);
      expect(error).not.toContain('s3cret');
    });

    it('when the arguments are in the wrong order', async () => {
      expect(await fails(repo, 'strict-tdd', folder)).toContain('プリセット名をリポジトリまたはパスの前に指定');
    });

    it.each<['offline' | 'denied']>([['offline'], ['denied']])(
      "when the preset collection can't be downloaded (%s)",
      async (failure) => {
        commit();
        host.fail(failure);
        const error = await fails('strict-tdd', repo);
        expect(error).toContain(`プリセット集 ${repo} をダウンロードできませんでした: `);
        expect(error).not.toContain('openspec list'); // It isn't linked yet.
      }
    );

    it('when a preset does not exist', async () => {
      const error = await fails('strict-tdd', 'gone', folder);
      expect(error).toContain("'gone' というプリセットはありません");
      expect(error).not.toContain('openspec preset update');
    });

    it('when a preset is newer than the commit the project links', async () => {
      commit();
      const sha = commit({ 'presets/lightweight-tdd.yaml': null });
      configure(presetsYaml([{ repo, sha, use: ['strict-tdd'] }]));
      commit();
      const error = await fails('lightweight-tdd', repo);
      expect(error).toContain(
        `このプロジェクトが参照する ${repo} のコミットに 'lightweight-tdd' というプリセットはありません。`
      );
      expect(error).toContain('"openspec preset update" を実行してから再試行');
    });

    it.each([
      ['has an unknown field', `${PRESET}rule: oops\n`, 'rule'],
      ['has invalid lifecycle actions', `${PRESET}lifecycle:\n  oops: 1\n`, 'oops'],
    ])('when a preset %s', async (_, content, expected) => {
      writePreset(folder, 'bad', content);
      expect(await fails('bad', folder)).toContain(expected);
    });

    it('when config.yaml has the same key twice', async () => {
      configure('schema: spec-driven\nrules: {tasks: [a]}\nrules: {tasks: [b]}\n');
      const error = await fails('strict-tdd', folder);
      expect(error).toContain('Map keys must be unique at line 3');
      expect(error).toContain(`${configPath()} の YAML を修正してください。`);
    });

    it('when a preset and the project have an action with the same name', async () => {
      const lifecycle = 'lifecycle:\n  actions:\n    verify-tests:\n      instructions: Go\n';
      writePreset(folder, 'strict-tdd', PRESET + lifecycle);
      configure(lifecycle);
      const error = await fails('strict-tdd', folder);
      expect(error).toContain("'verify-tests'");
      expect(error).toContain(path.join(folder, 'presets', 'strict-tdd.yaml'));
      expect(error).toContain(configPath());
    });

    it('without pointing at the downloaded copy of a repo', async () => {
      commit({ 'presets/strict-tdd.yaml': `${PRESET}rule: x\n` });
      const error = await fails('strict-tdd', repo);
      expect(error).toContain(
        "修正: そのリポジトリ 内の presets/strict-tdd.yaml から削除してください。指定できる設定は schema, context, rules, operations, lifecycle です。 リンク済みの場合は、続けて次を実行してください: openspec preset update"
      );
      expect(error).not.toContain(path.join(tempDir, 'data'));

      commit({ 'presets/strict-tdd.yaml': `${PRESET}lifecycle: nope\n` });
      const lifecycle = await fails('strict-tdd', repo);
      expect(lifecycle).toContain(`修正: ${repo} 内の presets/strict-tdd.yaml の lifecycle を修正してください。`);
      expect(lifecycle).not.toContain(path.join(tempDir, 'data'));
    });

    it('when the project links a preset with that name from another repo', async () => {
      const sha = commit();
      configure(presetsYaml([{ repo, sha, use: ['strict-tdd'] }]));
      commit({}, 'other/presets');
      const error = await fails('strict-tdd', host.url('other/presets'));
      expect(error).toContain(`'strict-tdd' はすでに ${repo} からリンクされています。`);
    });

    it('when the project links a preset with that name from a repo, and this one is local', async () => {
      configure(presetsYaml([{ repo, sha: commit(), use: ['strict-tdd'] }]));
      const error = await fails('strict-tdd', folder);
      expect(error).toContain(`'strict-tdd' はすでに ${repo} からリンクされています。`);
      expect(error).toContain(`${configPath()} を手動で編集`);
    });

    it('when the project links a preset with that name from another folder', async () => {
      const other = path.join(tempDir, 'other');
      writePreset(other, 'strict-tdd', PRESET);
      configure(presetsYaml([{ path: other, use: ['strict-tdd'] }]));
      expect(await fails('strict-tdd', folder)).toContain(`すでに ${other} からリンク`);
    });

    it('when presets is an alias', async () => {
      configure(
        `links: &links [{path: ${JSON.stringify(folder)}, use: [lightweight-tdd]}]\npresets: *links\n`
      );
      commit();
      expect(await fails('strict-tdd', repo)).toContain(`${configPath()} を自動で編集できませんでした。`);
    });

    it('when the use list it edits has an alias', async () => {
      // The folder is named after its preset, so that the alias resolves to it.
      const named = path.join(root, 'openspec', 'strict-tdd');
      writePreset(named, 'strict-tdd', PRESET);
      writePreset(named, 'lightweight-tdd', PRESET);
      configure('presets:\n  - path: &name strict-tdd\n    use: [*name, lightweight-tdd]\n');
      commit();
      expect(await fails('strict-tdd', repo)).toContain(`${configPath()} を自動で編集できませんでした。`);
    });

    it('outside a project', async () => {
      const outside = path.join(tempDir, 'outside');
      fs.mkdirSync(outside);
      const result = await run(['preset', 'add', 'strict-tdd', folder], outside);
      expect(result.exitCode).toBe(1);
      expect(fs.readdirSync(outside)).toEqual([]);
    });
  });

  describe('replaces a local link with a repo link', () => {
    it('if it is the only preset from the folder', async () => {
      const sha = commit();
      configure(`presets:\n  # Ours\n  - path: ${JSON.stringify(folder)}\n    use: [strict-tdd]\n`);
      expect(await succeeds('strict-tdd', repo)).toContain(
        `${folder} にある strict-tdd へのリンクを置き換えました。`
      );
      expect(links()).toEqual([{ repo, sha, use: ['strict-tdd'] }]);
      expect(config()).toContain('# Ours');
    });

    it('if the folder has other linked presets', async () => {
      const sha = commit();
      configure(presetsYaml([{ path: folder, use: ['lightweight-tdd', 'strict-tdd'] }]));
      await succeeds('strict-tdd', repo);
      expect(links()).toEqual([
        { path: folder, use: ['lightweight-tdd'] },
        { repo, sha, use: ['strict-tdd'] },
      ]);
    });

    it.each<[string, string[]]>([
      ['and has the folder to itself', ['strict-tdd']],
      ['and shares the folder', ['strict-tdd', 'lightweight-tdd']],
    ])('and keeps the default, if the preset is it %s', async (_, use) => {
      const sha = commit({ 'presets/other.yaml': PRESET });
      configure(
        presetsYaml([
          { path: folder, use },
          { repo, sha, use: ['other'] },
        ])
      );
      await succeeds('strict-tdd', repo);
      expect(links()[0]).toEqual({ repo, sha, use: ['strict-tdd', 'other'] });
      const change = await run(['new', 'change', 'add-login', '--json']);
      expect(JSON.parse(change.stdout).change.preset).toBe('strict-tdd');
    });

    it('if the folder is missing', async () => {
      const sha = commit();
      configure(presetsYaml([{ path: path.join(tempDir, 'gone'), use: ['strict-tdd'] }]));
      await succeeds('strict-tdd', repo);
      expect(links()).toEqual([{ repo, sha, use: ['strict-tdd'] }]);
    });
  });

  it('works when another link is broken', async () => {
    const broken = { repo: host.url('gone/presets'), sha: GONE, use: ['other'] };
    configure(presetsYaml([broken]));
    const result = await add('strict-tdd', folder);
    expect(result.exitCode, result.stderr).toBe(0);
    expect(links()).toEqual([broken, { path: folder, use: ['strict-tdd'] }]);
  });
});
