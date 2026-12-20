import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import { Command } from 'commander';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { runCLI } from '../helpers/run-cli.js';

/**
 * `openspec config edit` runs $EDITOR (or $VISUAL). Those variables hold a
 * command line such as `code --wait` or `"/path with spaces/subl" -w`, not a
 * bare program name. Passing the whole value to spawn as the executable made
 * every such setting fail with an uncaught ENOENT and a Node stack trace.
 */

// A stand-in editor: records the arguments it was given, optionally rewrites
// the file it was asked to edit, then exits with the requested status.
const FAKE_EDITOR = [
  "const fs = require('fs');",
  'const args = process.argv.slice(2);',
  'fs.writeFileSync(process.env.OPENSPEC_TEST_EDITOR_LOG, JSON.stringify(args));',
  'if (process.env.OPENSPEC_TEST_EDITOR_WRITE !== undefined) {',
  '  fs.writeFileSync(args[args.length - 1], process.env.OPENSPEC_TEST_EDITOR_WRITE);',
  '}',
  "process.exit(Number(process.env.OPENSPEC_TEST_EDITOR_EXIT || '0'));",
  '',
].join('\n');

const MISSING_EDITOR = 'openspec-test-missing-editor --wait';

// Each test starts a real editor process; allow for slow CI runners.
const T = 30_000;

const quote = (value: string) => `"${value}"`;

async function runConfigCommand(args: string[]): Promise<void> {
  const { registerConfigCommand } = await import('../../src/cli/commands/config.js');
  const program = new Command();
  registerConfigCommand(program);
  await program.parseAsync(['node', 'openspec', 'config', ...args]);
}

/** A temp dir whose name contains spaces, holding the fake editor. */
function makeFixture() {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'openspec config edit '));
  const editorDir = path.join(tempDir, 'fake editor');
  fs.mkdirSync(editorDir);
  const editorScript = path.join(editorDir, 'editor.cjs');
  fs.writeFileSync(editorScript, FAKE_EDITOR);
  const configHome = path.join(tempDir, 'config home');
  return {
    tempDir,
    editorDir,
    configHome,
    configPath: path.join(configHome, 'openspec', 'config.json'),
    logPath: path.join(tempDir, 'editor-args.json'),
    /** An EDITOR value running the fake editor, with its paths quoted. */
    nodeEditor: (...args: string[]) => [quote(process.execPath), quote(editorScript), ...args].join(' '),
  };
}

describe('config edit', () => {
  let fixture: ReturnType<typeof makeFixture>;
  let originalExitCode: typeof process.exitCode;
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>;
  let consoleLogSpy: ReturnType<typeof vi.spyOn>;

  // Load the command module once, outside any single test's timeout: it pulls
  // in a large module graph. The config path is read from the environment on
  // every call, so the module does not need reloading between tests.
  beforeAll(async () => {
    await import('../../src/commands/config.js');
  }, 60_000);

  beforeEach(() => {
    fixture = makeFixture();
    originalExitCode = process.exitCode;
    process.exitCode = undefined;

    // 子プロセスが各テストの値を継承できるよう、process.env 自体は置き換えない。
    vi.stubEnv('XDG_CONFIG_HOME', fixture.configHome);
    vi.stubEnv('OPENSPEC_TEST_EDITOR_LOG', fixture.logPath);
    vi.stubEnv('EDITOR', undefined);
    vi.stubEnv('VISUAL', undefined);
    vi.stubEnv('OPENSPEC_TEST_EDITOR_EXIT', undefined);
    vi.stubEnv('OPENSPEC_TEST_EDITOR_WRITE', undefined);

    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    process.exitCode = originalExitCode;
    fs.rmSync(fixture.tempDir, { recursive: true, force: true });
    consoleErrorSpy.mockRestore();
    consoleLogSpy.mockRestore();
  });

  const editorArgs = () => JSON.parse(fs.readFileSync(fixture.logPath, 'utf-8')) as string[];
  const errors = () => consoleErrorSpy.mock.calls.map((call) => call.join(' ')).join('\n');

  it('passes the arguments in EDITOR through to the editor', async () => {
    vi.stubEnv('EDITOR', fixture.nodeEditor('--wait'));

    await runConfigCommand(['edit']);

    expect(process.exitCode).toBeUndefined();
    expect(editorArgs()).toEqual(['--wait', fixture.configPath]);
  }, T);

  it('runs a quoted editor path with spaces on a config path with spaces', async () => {
    vi.stubEnv('EDITOR', fixture.nodeEditor('-w'));

    await runConfigCommand(['edit']);

    expect(fixture.editorDir).toContain(' ');
    expect(fixture.configPath).toContain(' ');
    expect(process.exitCode).toBeUndefined();
    expect(editorArgs()).toEqual(['-w', fixture.configPath]);
  }, T);

  it('uses VISUAL when EDITOR is unset', async () => {
    vi.stubEnv('VISUAL', fixture.nodeEditor('--from-visual'));

    await runConfigCommand(['edit']);

    expect(process.exitCode).toBeUndefined();
    expect(editorArgs()).toEqual(['--from-visual', fixture.configPath]);
  }, T);

  it('prefers EDITOR when EDITOR and VISUAL are both set', async () => {
    vi.stubEnv('EDITOR', fixture.nodeEditor('--from-editor'));
    vi.stubEnv('VISUAL', fixture.nodeEditor('--from-visual'));

    await runConfigCommand(['edit']);

    expect(editorArgs()).toEqual(['--from-editor', fixture.configPath]);
  }, T);

  it('reports an editor that cannot be found instead of throwing', async () => {
    vi.stubEnv('EDITOR', MISSING_EDITOR);

    await expect(runConfigCommand(['edit'])).resolves.toBeUndefined();

    expect(process.exitCode).toBe(1);
    expect(errors()).toContain(MISSING_EDITOR);
  }, T);

  it('reports an editor that exits non-zero instead of throwing', async () => {
    vi.stubEnv('EDITOR', fixture.nodeEditor('--wait'));
    vi.stubEnv('OPENSPEC_TEST_EDITOR_EXIT', '3');

    await expect(runConfigCommand(['edit'])).resolves.toBeUndefined();

    expect(process.exitCode).toBe(1);
    expect(errors()).toContain('がコード 3 で終了しました');
  }, T);

  it('still validates the file once the editor closes', async () => {
    vi.stubEnv('EDITOR', fixture.nodeEditor('--wait'));
    vi.stubEnv('OPENSPEC_TEST_EDITOR_WRITE', '{ not json');

    await runConfigCommand(['edit']);

    expect(process.exitCode).toBe(1);
    expect(errors()).toContain('JSON が無効');
  }, T);

  it('reports when no editor is configured', async () => {
    await runConfigCommand(['edit']);

    expect(process.exitCode).toBe(1);
    expect(errors()).toContain('エディタが設定されていません');
  }, T);

  it.skipIf(process.platform === 'win32')('still runs an unquoted absolute editor path with spaces', async () => {
    const editor = path.join(fixture.editorDir, 'ed');
    fs.writeFileSync(editor, '#!/bin/sh\nprintf \'%s\\n\' "$@" > "$OPENSPEC_TEST_EDITOR_LOG"\n', { mode: 0o755 });
    vi.stubEnv('EDITOR', editor);

    await runConfigCommand(['edit']);

    expect(process.exitCode).toBeUndefined();
    expect(fs.readFileSync(fixture.logPath, 'utf-8')).toBe(`${fixture.configPath}\n`);
  }, T);

  it.skipIf(process.platform === 'win32')('still runs a bare command name', async () => {
    vi.stubEnv('EDITOR', 'true');

    await runConfigCommand(['edit']);

    expect(process.exitCode).toBeUndefined();
  }, T);

  it('never hands the value to a shell', async () => {
    vi.stubEnv('EDITOR', fixture.nodeEditor('--wait', ';', '&&', '|', '$HOME', '`id`'));

    await runConfigCommand(['edit']);

    expect(process.exitCode).toBeUndefined();
    expect(editorArgs()).toEqual(['--wait', ';', '&&', '|', '$HOME', '`id`', fixture.configPath]);
  }, T);

  it('reports an 閉じられていない引用符 without starting anything', async () => {
    vi.stubEnv('EDITOR', `"${process.execPath} --wait`);

    await runConfigCommand(['edit']);

    expect(process.exitCode).toBe(1);
    expect(errors()).toContain('閉じられていない引用符');
    expect(fs.existsSync(fixture.logPath)).toBe(false);
  }, T);

  it('shows the install hint for a missing editor', async () => {
    vi.stubEnv('EDITOR', MISSING_EDITOR);

    await runConfigCommand(['edit']);

    expect(errors()).toContain('EDITOR または VISUAL にインストール済みのエディタのコマンドを設定してください');
  }, T);

  it.skipIf(process.platform === 'win32')('runs a single-quoted editor path with spaces', async () => {
    vi.stubEnv('EDITOR', `'${process.execPath}' '${path.join(fixture.editorDir, 'editor.cjs')}' -w`);

    await runConfigCommand(['edit']);

    expect(process.exitCode).toBeUndefined();
    expect(editorArgs()).toEqual(['-w', fixture.configPath]);
  }, T);

  it.skipIf(process.platform === 'win32')('omits the install hint when the editor exists but cannot run', async () => {
    const editor = path.join(fixture.editorDir, 'not executable');
    fs.writeFileSync(editor, '#!/bin/sh\n', { mode: 0o644 });
    vi.stubEnv('EDITOR', `"${editor}" --wait`);

    await runConfigCommand(['edit']);

    expect(process.exitCode).toBe(1);
    expect(errors()).toContain('を起動できませんでした');
    expect(errors()).not.toContain('EDITOR または VISUAL にインストール済みのエディタのコマンドを設定してください');
  }, T);
});

describe('splitEditorCommand', () => {
  let split: typeof import('../../src/commands/config.js').splitEditorCommand;

  beforeAll(async () => {
    ({ splitEditorCommand: split } = await import('../../src/commands/config.js'));
  }, 60_000);

  it('splits a command and its arguments', () => {
    expect(split('code --wait', 'darwin')).toEqual(['code', '--wait']);
    expect(split('  emacsclient   -t  ', 'linux')).toEqual(['emacsclient', '-t']);
  });

  it('keeps a double-quoted path with spaces as one word', () => {
    expect(split('"/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code" --wait', 'darwin')).toEqual([
      '/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code',
      '--wait',
    ]);
  });

  it('honors single quotes and backslash escapes on POSIX', () => {
    expect(split("'/opt/Sublime Text/subl' -w", 'linux')).toEqual(['/opt/Sublime Text/subl', '-w']);
    expect(split('/opt/Sublime\\ Text/subl -w', 'linux')).toEqual(['/opt/Sublime Text/subl', '-w']);
    expect(split('"a \\" b" "c\\d"', 'linux')).toEqual(['a " b', 'c\\d']);
  });

  it('keeps Windows backslashes and single quotes literal', () => {
    expect(split('"C:\\Program Files\\Microsoft VS Code\\bin\\code.cmd" --wait', 'win32')).toEqual([
      'C:\\Program Files\\Microsoft VS Code\\bin\\code.cmd',
      '--wait',
    ]);
    expect(split("C:\\Users\\O'Brien\\npp.exe -multiInst", 'win32')).toEqual([
      "C:\\Users\\O'Brien\\npp.exe",
      '-multiInst',
    ]);
  });

  it('treats shell metacharacters as plain text', () => {
    expect(split('vim; rm -rf ~ $(id) `id` | cat', 'linux')).toEqual(['vim;', 'rm', '-rf', '~', '$(id)', '`id`', '|', 'cat']);
  });

  it('keeps an empty quoted argument', () => {
    expect(split('ed ""', 'linux')).toEqual(['ed', '']);
  });

  it('returns null for an 閉じられていない引用符 and nothing for a blank value', () => {
    expect(split('"code --wait', 'darwin')).toBeNull();
    expect(split("'code", 'linux')).toBeNull();
    expect(split('   ', 'linux')).toEqual([]);
  });
});

describe('openspec config edit (end to end)', () => {
  let fixture: ReturnType<typeof makeFixture>;

  beforeEach(() => {
    fixture = makeFixture();
  });

  afterEach(() => {
    fs.rmSync(fixture.tempDir, { recursive: true, force: true });
  });

  const env = (editor: string) => ({
    XDG_CONFIG_HOME: fixture.configHome,
    OPENSPEC_TEST_EDITOR_LOG: fixture.logPath,
    EDITOR: editor,
    VISUAL: '',
  });

  it('opens the config with an EDITOR that carries arguments', async () => {
    const result = await runCLI(['config', 'edit'], { env: env(fixture.nodeEditor('--wait')), timeoutMs: 60_000 });

    expect(result.exitCode).toBe(0);
    expect(JSON.parse(fs.readFileSync(fixture.logPath, 'utf-8'))).toEqual(['--wait', fixture.configPath]);
  }, 120_000);

  it('reports an editor that cannot be found without a stack trace', async () => {
    const result = await runCLI(['config', 'edit'], { env: env(MISSING_EDITOR), timeoutMs: 60_000 });

    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain(MISSING_EDITOR);
    expect(result.stderr).not.toMatch(/node:internal/);
    expect(result.stderr).not.toMatch(/^\s+at /m);
  }, 120_000);
});
