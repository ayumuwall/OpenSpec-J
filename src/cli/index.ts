import { Command, Option } from 'commander';
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';
import { existsSync, promises as fs } from 'fs';
import type { ArchiveOptions } from '../core/archive.js';
import type { LifecycleActionsOptions } from '../commands/lifecycle.js';
import { registerSpecCommand } from './commands/spec.js';
import { registerConfigCommand } from './commands/config.js';
import { registerPresetCommand } from './commands/preset.js';
import { registerSchemaCommand } from './commands/schema.js';
import { registerStoreCommand } from './commands/store.js';
import { registerDoctorCommand } from './commands/doctor.js';
import { registerContextCommand } from './commands/context.js';
import { registerWorksetCommand } from './commands/workset.js';
import { DEFAULT_SCHEMA } from '../commands/workflow/default-schema.js';
import type {
  StatusOptions,
  InstructionsOptions,
  TemplatesOptions,
  SchemasOptions,
  NewChangeOptions,
} from '../commands/workflow/index.js';
import { COMMON_FLAGS } from '../core/completions/shared-flags.js';
import { configureJapaneseHelp } from './help.js';

// Startup cost: every command's implementation, and the packages it uses,
// loads with `await import()` inside its action. This module and
// ./commands/ only define commands (names, options, help), so `--version`,
// `--help`, and each command load no other command's implementation.

const STORE_OPTION_DESCRIPTION = COMMON_FLAGS.store.description;

// Deliberate rejection path: --store-path stays registered (hidden) so the
// resolver can explain that registering the path is the supported route,
// instead of Commander emitting a generic unknown-option error (or, for
// `show`, silently ignoring it via allowUnknownOption).
function hiddenStorePathOption(): Option {
  return new Option(
    '--store-path <path>',
    'サポートされていません。"openspec store register <path>" でパスを登録し、--store <id> を使用してください'
  ).hideHelp();
}

async function failWithError(
  error: unknown,
  json?: { enabled: boolean | undefined; payload?: Record<string, unknown>; fallbackCode?: string }
): Promise<void> {
  // The agent contract: every --json failure leaves exactly one JSON
  // document on stdout (the command's null-shape plus a status array).
  if (json?.enabled) {
    const { asStatus } = await import('../commands/shared-output.js');
    console.log(
      JSON.stringify(
        { ...(json.payload ?? {}), status: [asStatus(error, json.fallbackCode ?? 'command_error')] },
        null,
        2
      )
    );
    process.exitCode = 1;
    return;
  }
  const { default: ora } = await import('ora');
  ora().fail(`エラー: ${(error as Error).message}`);
  // Resolution and store errors carry a pasteable fix - never drop it.
  const fix = (error as { diagnostic?: { fix?: string } }).diagnostic?.fix;
  if (fix) {
    console.error(`修正: ${fix}`);
  }
  process.exitCode = process.exitCode ?? 1;
}

/** Reports an error from a deprecated `openspec change` command. */
async function failChangeCommand(error: unknown, json: boolean | undefined): Promise<void> {
  const { isPresetError } = await import('../core/presets/errors.js');
  if (isPresetError(error)) {
    await failWithError(error, { enabled: json });
    return;
  }
  console.error(`エラー: ${(error as Error).message}`);
  process.exitCode = 1;
}

const program = new Command();
const require = createRequire(import.meta.url);
const { version } = require('../../package.json');

/**
 * Get the full command path for nested commands.
 * For example: 'change show' -> 'change:show'
 */
export function getCommandPath(command: Command): string {
  const names: string[] = [];
  let current: Command | null = command;

  while (current) {
    const name = current.name();
    // Skip the root 'openspec' command
    if (name && name !== 'openspec') {
      names.unshift(name);
    }
    current = current.parent;
  }

  return names.join(':') || 'openspec';
}

/**
 * True when the executing command asked for JSON output — used to suppress the
 * first-run telemetry notice so stdout stays a single valid JSON document.
 *
 * `--json` reaches commands three ways, so a single parsed option is not enough:
 * - declared on the leaf (`openspec status --json`) → `opts().json`
 * - declared on a parent group and read via globals (`openspec workset --json list`)
 *   → `optsWithGlobals().json`
 * - a residual arg on a permissive group that never declares the option
 *   (`openspec store --json`, which detects it from `command.args`) → `args`
 *
 * Suppressing is always safe: the disclosure is only deferred to the next
 * non-JSON run, never lost, whereas printing it on a JSON run corrupts stdout.
 */
export function isJsonRun(command: Command): boolean {
  return (
    command.optsWithGlobals().json === true ||
    command.args.includes('--json')
  );
}

/**
 * True for the commands that exist to serve shell completions: the user-facing
 * `openspec completion ...` group and the hidden `__complete` resolver that
 * generated completion scripts call on every Tab press. Tipping either about
 * completions is noise, and `__complete` would burn the one-shot tip invisibly.
 */
export function isCompletionRun(commandPath: string): boolean {
  return commandPath.split(':')[0] === 'completion' || commandPath === '__complete';
}

/**
 * True for the hidden `__complete` resolver alone. It runs on every Tab press,
 * so the hooks skip telemetry and the completion tip for it entirely.
 */
export function isTabCompletionRun(commandPath: string): boolean {
  return commandPath === '__complete';
}

/**
 * True when the first-run completions tip must be deferred rather than shown.
 *
 * Deferring keeps the tip unconsumed, so it still reaches the user on a later
 * run that can actually carry it. All three cases are runs nobody would read a
 * hint from: JSON output, the completion machinery itself, and a stderr that is
 * not a terminal — pipes and the agent-driven runs that dominate this CLI's
 * usage would otherwise burn the user's one-shot tip into a log nobody opens.
 */
export function shouldDeferCompletionTip(command: Command, stderrIsTty: boolean): boolean {
  return isJsonRun(command) || isCompletionRun(getCommandPath(command)) || !stderrIsTty;
}

program
  .name('openspec')
  .description('AI との共同作業を前提に設計した仕様駆動開発フレームワーク')
  .version(version, '-V, --version', 'バージョンを表示');

configureJapaneseHelp(program);

// Global options
program.option('--no-color', '色付き出力を無効化');

program
  .command('version')
  .description('インストール済みの OpenSpec のバージョンと更新の有無を表示')
  .option('--json', 'JSON で出力')
  .option('--check', 'レジストリで新しいバージョンを確認')
  .action(async (options: { json?: boolean; check?: boolean }) => {
    const {
      getCliInstallInfo,
      checkForCliUpdate,
      getCliUpdateCommand,
      canSelfUpgrade,
      buildVersionReportLines,
    } = await import('../core/version-check.js');
    const install = getCliInstallInfo();
    const update = options.check ? await checkForCliUpdate({ requested: true }) : undefined;
    const command = update?.status === 'available' ? getCliUpdateCommand(install) : null;
    const output = {
      schemaVersion: 1,
      version,
      install,
      ...(update
        ? {
            update: {
              ...update,
              command,
              canSelfUpgrade:
                update.status === 'available'
                  ? canSelfUpgrade(install.location, process.cwd())
                  : false,
            },
          }
        : {}),
    };

    if (options.json) {
      console.log(JSON.stringify(output, null, 2));
      return;
    }

    console.log(buildVersionReportLines(version, install, update, command).join('\n'));
  });

// Apply global flags and telemetry before any command runs
// Note: preAction receives (thisCommand, actionCommand) where:
// - thisCommand: the command where hook was added (root program)
// - actionCommand: the command actually being executed (subcommand)
program.hook('preAction', async (thisCommand, actionCommand) => {
  const opts = thisCommand.opts();
  if (opts.color === false) {
    process.env.NO_COLOR = '1';
  }

  // `__complete` runs on every Tab press, with stderr sent to /dev/null by the
  // generated scripts. Tracking it would hold each press open for the request,
  // and the first-run notice would be marked seen without anyone reading it.
  if (isTabCompletionRun(getCommandPath(actionCommand))) {
    return;
  }

  // Show first-run telemetry notice (if not seen). It's written to stderr, so it
  // never pollutes stdout — but --json runs still defer it (see isJsonRun) so the
  // very first invocation stays free of any incidental output on either stream.
  const { maybeShowTelemetryNotice, trackCommand } = await import('../telemetry/index.js');
  await maybeShowTelemetryNotice({ silent: isJsonRun(actionCommand) });

  // Track command execution (use actionCommand to get the actual subcommand)
  const commandPath = getCommandPath(actionCommand);

  await trackCommand(commandPath, version);
});

// Shutdown telemetry after command completes
program.hook('postAction', async (_thisCommand, actionCommand) => {
  // Nothing to flush (preAction tracked nothing), and the tip is always
  // deferred for completion runs, so skip loading either module.
  if (isTabCompletionRun(getCommandPath(actionCommand))) {
    return;
  }

  // Show the first-run shell-completions tip (on stderr, so piped stdout stays
  // clean). postAction, not preAction: the tip trails the command's own output
  // instead of pushing an error message or `init`'s setup summary down the
  // screen. Deferred — not consumed — whenever nobody would read it: JSON runs,
  // `openspec completion ...`, and a stderr that is not a terminal (agents and
  // pipes would otherwise silently burn the user's one-shot tip).
  try {
    const { maybeShowCompletionTip } = await import('../core/completion-tip.js');
    await maybeShowCompletionTip({
      silent: shouldDeferCompletionTip(actionCommand, Boolean(process.stderr.isTTY)),
    });
  } finally {
    // The flush runs even if the hint throws: parse() is synchronous, so a
    // rejection here has no catch anywhere above it.
    const { shutdown } = await import('../telemetry/index.js');
    await shutdown();
  }
});

function initToolsHelp(): string {
  const require = createRequire(import.meta.url);
  const { AI_TOOLS, TOOL_ID_ALIASES } = require('../core/config.js') as typeof import('../core/config.js');
  const ids = AI_TOOLS.map(tool => tool.value).join(', ');
  const aliases = Object.entries(TOOL_ID_ALIASES).map(([old, id]) => `${old}（現在は ${id}）`);
  return `\n"all"、"none"、または次の ID をカンマ区切りで指定してください: ${ids}。旧 ID も使用できます: ${aliases.join(', ')}。`;
}

program
  .command('init [path]')
  .description('プロジェクトで OpenSpec を初期化')
  .option('--tools <tools>', 'all、none、またはカンマ区切りのツール ID を設定')
  .addHelpText('after', initToolsHelp)
  .option('--language <language>', '新しい OpenSpec アーティファクトを記述する言語')
  .option('--force', '確認なしで旧ファイルを削除し、対象のグローバルスキルへの編集を破棄')
  .option('--profile <profile>', 'グローバル設定のプロファイルを上書き（core または custom）')
  .option('--no-animation', 'アニメーションの代わりに静的なウェルカム画面を表示')
  .option('--copilot-cloud', '確認なしで GitHub Copilot クラウドコーディングエージェント用ファイルをセットアップ')
  .option('--no-copilot-cloud', 'GitHub Copilot クラウドコーディングエージェント用ファイルの生成をスキップ')
  .option('--scope <scope>', 'スキルの保存先: global（このマシンの全プロジェクト）または project')
  .action(async (targetPath = '.', options?: { tools?: string; language?: string; force?: boolean; profile?: string; animation?: boolean; copilotCloud?: boolean; scope?: string }) => {
    try {
      // Validate that the path is a valid directory
      const resolvedPath = path.resolve(targetPath);

      try {
        const stats = await fs.stat(resolvedPath);
        if (!stats.isDirectory()) {
          throw new Error(`パス "${targetPath}" はディレクトリではありません`);
        }
      } catch (error: any) {
        if (error.code === 'ENOENT') {
          // Directory doesn't exist, but we can create it
          console.log(`ディレクトリ "${targetPath}" が存在しないため作成します。`);
        } else if (error.message && error.message.includes('ディレクトリではありません')) {
          throw error;
        } else {
          throw new Error(`パス "${targetPath}" にアクセスできません: ${error.message}`);
        }
      }

      const { InitCommand } = await import('../core/init.js');
      const initCommand = new InitCommand({
        tools: options?.tools,
        language: options?.language,
        force: options?.force,
        profile: options?.profile,
        animation: options?.animation,
        copilotCloud: options?.copilotCloud,
        scope: options?.scope,
      });
      await initCommand.execute(targetPath);
    } catch (error) {
      await failWithError(error);
      process.exit(1);
    }
  });

// Hidden alias: 'experimental' -> 'init' for backwards compatibility
program
  .command('experimental', { hidden: true })
  .description('init の別名（非推奨）')
  .option('--tool <tool-id>', '対象の AI ツール（--tools に対応）')
  .option('--no-interactive', '対話プロンプトを無効化')
  .action(async (options?: { tool?: string; noInteractive?: boolean }) => {
    try {
      console.log('注意: "openspec experimental" は非推奨です。"openspec init" を使ってください。');
      const { InitCommand } = await import('../core/init.js');
      const initCommand = new InitCommand({
        tools: options?.tool,
        interactive: options?.noInteractive === true ? false : undefined,
      });
      await initCommand.execute('.');
    } catch (error) {
      await failWithError(error);
      process.exit(1);
    }
  });

program
  .command('update [path]')
  .description('OpenSpec の指示ファイルを更新')
  .option('--force', '最新のスキルも書き直し、対象のグローバルスキルへの編集を確認なしで破棄')
  .option('--dry-run', '書き込まずに更新内容を表示')
  .option('--json', '--dry-run と併用して更新計画を JSON で出力')
  .action(
    async (
      targetPath = '.',
      options?: { force?: boolean; dryRun?: boolean; json?: boolean }
    ) => {
    try {
      if (options?.json && !options?.dryRun) {
        console.error('--json は --dry-run と併用する場合だけ指定できます。');
        process.exitCode = 1;
        return;
      }

      // A dry run reports the plan and nothing else: no network check, no
      // upgrade prompt, no output that would break --json. Its `asks` therefore
      // excludes the CLI upgrade prompt below.
      if (options?.dryRun) {
        const [{ UpdateCommand }, { formatUpdatePlan }] = await Promise.all([
          import('../core/update.js'),
          import('../core/update-plan.js'),
        ]);
        const plan = await new UpdateCommand({
          force: options?.force,
          dryRun: true,
        }).plan(targetPath);
        console.log(options?.json ? JSON.stringify(plan, null, 2) : formatUpdatePlan(plan));
        return;
      }

      const [
        {
          getInstallDir,
          isSourceCheckout,
          getAvailableCliUpdate,
          shouldOfferUpgrade,
          displayCliUpdateNote,
          offerCliUpgrade,
          rerunUpdateWithUpgradedCli,
          displayUpgradeCommand,
        },
        { isInteractive },
        { UpdateCommand },
      ] = await Promise.all([
        import('../core/version-check.js'),
        import('../utils/interactive.js'),
        import('../core/update.js'),
      ]);
      const installDir = getInstallDir();
      // Running from a clone: the version is whatever the branch says, so any
      // upgrade advice would be noise. Decided before the request, so a
      // contributor never waits on an answer that gets thrown away.
      const latestVersion = isSourceCheckout(installDir) ? null : await getAvailableCliUpdate();
      const announce = latestVersion !== null;
      // Offer to upgrade first: this process generates files from its own
      // templates, so upgrading afterwards would leave the old ones on disk.
      // Both streams must be a terminal — with stdout redirected the question
      // lands in the file and the user waits at a blank screen forever.
      const canOffer =
        announce &&
        shouldOfferUpgrade({
          installDir,
          projectPath: targetPath,
          interactive: isInteractive(),
          stdoutIsTty: Boolean(process.stdout.isTTY),
        });

      let declined = false;
      if (latestVersion && canOffer) {
        displayCliUpdateNote(latestVersion, targetPath, { withCommand: false });
        const outcome = await offerCliUpgrade(latestVersion);

        // Set the code and return rather than process.exit: exiting here would
        // skip commander's postAction hook, killing the telemetry flush
        // mid-request.
        if (outcome === 'cancelled') {
          // Ctrl-C means stop the command, not fall through to more prompts.
          process.exitCode = 130;
          return;
        }
        if (outcome === 'upgraded') {
          process.exitCode = await rerunUpdateWithUpgradedCli(targetPath, {
            force: options?.force,
          });
          return;
        }
        // Declined, failed, or upgraded-but-unreachable: fall through to the
        // update, then leave the command on screen underneath it.
        declined = true;
      }

      const updateCommand = new UpdateCommand({ force: options?.force });
      await updateCommand.execute(targetPath);

      if (declined) {
        // The headline was printed before the prompt; only the manual route is
        // still owed, and it belongs where the user is looking now.
        displayUpgradeCommand(targetPath);
      } else if (latestVersion) {
        displayCliUpdateNote(latestVersion, targetPath);
      }

      // Once per machine, a package-manager user hears the standalone install
      // exists. Offered, never pushed; deferred when stderr is not a terminal.
      const { maybeShowStandaloneTip } = await import('../core/standalone-tip.js');
      await maybeShowStandaloneTip({ silent: !process.stderr.isTTY });
    } catch (error) {
      // The --json dry run follows the agent contract: exactly one JSON
      // document on stdout, even on failure.
      // failWithError sets the exit code. Returning instead of process.exit()
      // lets piped stdout drain - an exit can cut the JSON document short where
      // pipes are asynchronous (macOS, Windows) - and keeps commander's
      // postAction telemetry flush, as the upgrade paths above already do.
      await failWithError(error, {
        enabled: options?.dryRun && options?.json,
        payload: { changes: [], notes: [], failures: [], asks: false },
        fallbackCode: 'update_error',
      });
    }
    }
  );

program
  .command('install [version]')
  .description('Node.js 不要の単体実行版 openspec をインストール（[version] 省略時は最新リリース）')
  .action(async (version?: string) => {
    try {
      const { installStandalone } = await import('../commands/install-standalone.js');
      await installStandalone({ version });
    } catch (error) {
      await failWithError(error);
      process.exit(1);
    }
  });

program
  .command('list')
  .description('項目を一覧表示（デフォルトは変更）。仕様は --specs を使用')
  .option('--specs', '変更ではなく仕様を一覧表示')
  .option('--changes', '変更を一覧表示（デフォルト）')
  .option('--archived', 'アーカイブ済みの変更だけを表示')
  .option('--all', '進行中とアーカイブ済みの変更を両方表示')
  .option('--sort <order>', '並び順: "recent"（デフォルト）または "name"', 'recent')
  .option('--json', 'JSON で出力（プログラム向け）')
  .option('--store <id>', STORE_OPTION_DESCRIPTION)
  .addOption(hiddenStorePathOption())
  .action(async (options?: { specs?: boolean; changes?: boolean; archived?: boolean; all?: boolean; sort?: string; json?: boolean; store?: string; storePath?: string }) => {
    try {
      if (options?.specs && (options.archived || options.all)) {
        throw new Error('--archived と --all は変更を一覧表示する場合だけ使用できます。');
      }
      const [{ resolveRootForCommand, toRootOutput }, { ListCommand }] = await Promise.all([
        import('../core/root-selection.js'),
        import('../core/list.js'),
      ]);
      const root = await resolveRootForCommand(options ?? {}, {
        json: options?.json,
        failurePayload: options?.specs ? { specs: [], root: null } : { changes: [], root: null },
        // Preserve the cwd fallback for pre-config.yaml projects. The resolver
        // still lets a registered/default store take precedence over it.
        allowImplicitRoot: existsSync(path.join(process.cwd(), 'openspec', 'project.md')),
      });
      if (!root) {
        return;
      }
      const listCommand = new ListCommand();
      const mode: 'changes' | 'specs' = options?.specs ? 'specs' : 'changes';
      const sort = options?.sort === 'name' ? 'name' : 'recent';
      await listCommand.execute(root.path, mode, {
        sort,
        json: options?.json,
        archived: options?.archived,
        all: options?.all,
        ...(options?.json ? { root: toRootOutput(root) } : {}),
      });
    } catch (error) {
      await failWithError(error, {
        enabled: options?.json,
        payload: options?.specs ? { specs: [], root: null } : { changes: [], root: null },
        fallbackCode: 'list_error',
      });
      process.exit(1);
    }
  });

program
  .command('view')
  .description('仕様と変更の対話型ダッシュボードを表示')
  .option('--store <id>', STORE_OPTION_DESCRIPTION)
  .addOption(hiddenStorePathOption())
  .action(async (options?: { store?: string; storePath?: string }) => {
    try {
      // Implicit cwd fallback stays enabled so `view` keeps accepting the same
      // directories as `list`/`status` — notably pre-config.yaml `openspec/`
      // dirs. ViewCommand still reports a missing openspec/ directory itself.
      const [{ resolveRootForCommand }, { ViewCommand }] = await Promise.all([
        import('../core/root-selection.js'),
        import('../core/view.js'),
      ]);
      const root = await resolveRootForCommand(options ?? {});
      if (!root) {
        return;
      }
      const viewCommand = new ViewCommand();
      await viewCommand.execute(root.path);
    } catch (error) {
      await failWithError(error);
      process.exit(1);
    }
  });

// Change command with subcommands
const changeCmd = program
  .command('change')
  .description('OpenSpec の変更提案を管理');

// Deprecation notice for noun-based commands
changeCmd.hook('preAction', () => {
  console.error('警告: "openspec change ..." コマンドは非推奨です。動詞から始まるコマンド（例: "openspec list", "openspec validate --changes"）を使用してください。');
});

changeCmd
  .command('show [change-name]')
  .description('変更提案を JSON または Markdown で表示')
  .option('--json', 'JSON で出力')
  .option('--deltas-only', '差分のみ表示（JSON のみ）')
  .option('--requirements-only', '--deltas-only の別名（非推奨）')
  .option('--diff', '仕様の差分を要件ごとに表示')
  .option('--no-interactive', '対話プロンプトを無効化')
  .action(async (changeName?: string, options?: { json?: boolean; requirementsOnly?: boolean; deltasOnly?: boolean; diff?: boolean; noInteractive?: boolean }) => {
    try {
      const { ChangeCommand } = await import('../commands/change.js');
      const changeCommand = new ChangeCommand();
      await changeCommand.show(changeName, options);
    } catch (error) {
      await failChangeCommand(error, options?.json);
    }
  });

changeCmd
  .command('list')
  .description('すべてのアクティブな変更を一覧表示（非推奨: "openspec list" を使用）')
  .option('--json', 'JSON で出力')
  .option('--long', 'ID、タイトル、件数を表示')
  .action(async (options?: { json?: boolean; long?: boolean }) => {
    try {
      console.error('警告: "openspec change list" は非推奨です。"openspec list" を使ってください。');
      const { ChangeCommand } = await import('../commands/change.js');
      const changeCommand = new ChangeCommand();
      await changeCommand.list(options);
    } catch (error) {
      console.error(`エラー: ${(error as Error).message}`);
      process.exitCode = 1;
    }
  });

changeCmd
  .command('validate [change-name]')
  .description('変更提案を検証')
  .option('--strict', '厳密検証モードを有効化')
  .option('--json', '検証レポートを JSON で出力')
  .option('--no-interactive', '対話プロンプトを無効化')
  .action(async (changeName?: string, options?: { strict?: boolean; json?: boolean; noInteractive?: boolean }) => {
    try {
      const { ChangeCommand } = await import('../commands/change.js');
      const changeCommand = new ChangeCommand();
      // validate() already sets process.exitCode, and Node honours it at
      // natural exit. Calling process.exit() here would skip commander's
      // postAction hook — the same trap called out for `update` below — which
      // kills the telemetry flush and the first-run completions tip on what is
      // a routine outcome, not an error: a change that fails validation.
      await changeCommand.validate(changeName, options);
    } catch (error) {
      await failChangeCommand(error, options?.json);
    }
  });

program
  .command('archive [change-name]')
  .description('完了した変更をアーカイブし、本仕様を更新')
  .addHelpText(
    'after',
    '\nAI エージェントを使う場合は、アーカイブスキルを使ってください。CLI の固定ルールによる仕様マージは保守段階にあります。既存の CLI ワークフローは引き続き利用できます。\nhttps://github.com/Fission-AI/OpenSpec/issues/2033'
  )
  .option('-y, --yes', '確認プロンプトをスキップ')
  .option('--skip-specs', '仕様更新処理をスキップ（インフラ、ツール、ドキュメントのみの変更に有用）')
  .option('--no-validate', '検証をスキップ（非推奨、確認が必要）')
  .option('--json', 'JSON で出力（非対話）')
  .option('--store <id>', STORE_OPTION_DESCRIPTION)
  .addOption(hiddenStorePathOption())
  .action(async (changeName?: string, options?: ArchiveOptions) => {
    try {
      const { ArchiveCommand } = await import('../core/archive.js');
      const archiveCommand = new ArchiveCommand();
      await archiveCommand.execute(changeName, options);
    } catch (error) {
      await failWithError(error);
      process.exit(1);
    }
  });

registerSpecCommand(program);
registerConfigCommand(program);
registerPresetCommand(program);
registerSchemaCommand(program);
registerStoreCommand(program);
registerDoctorCommand(program);
registerContextCommand(program);
registerWorksetCommand(program);

// Top-level validate command
program
  .command('validate [item-name]')
  .description('変更と仕様を検証')
  .option('--all', 'すべての変更と仕様を検証')
  .option('--changes', 'すべての変更を検証')
  .option('--specs', 'すべての仕様を検証')
  .option('--archived', 'アーカイブ済みの変更ですべてのタスクが完了しているか検証（pre-commit lint 向け）')
  .option('--report <full|findings>', '一括レポートの内容を選択: full|findings（--json と組み合わせると JSON で出力）')
  .option('--type <type>', 'あいまいな場合に項目タイプを指定: change|spec')
  .option('--strict', '厳密検証モードを有効化')
  .option('--json', '検証結果を JSON で出力')
  .option('--concurrency <n>', '最大同時検証数（デフォルトは環境変数 OPENSPEC_CONCURRENCY または 6）')
  .option('--no-interactive', '対話プロンプトを無効化')
  .option('--store <id>', STORE_OPTION_DESCRIPTION)
  .addOption(hiddenStorePathOption())
  .action(async (itemName?: string, options?: { all?: boolean; changes?: boolean; specs?: boolean; archived?: boolean; report?: string; type?: string; strict?: boolean; json?: boolean; noInteractive?: boolean; concurrency?: string; store?: string; storePath?: string }) => {
    try {
      const { ValidateCommand } = await import('../commands/validate.js');
      const validateCommand = new ValidateCommand();
      await validateCommand.execute(itemName, options);
    } catch (error) {
      await failWithError(error, { enabled: options?.json, fallbackCode: 'validate_error' });
      process.exit(1);
    }
  });

// Top-level show command
program
  .command('show [item-name]')
  .description('変更または仕様を表示')
  .option('--json', 'JSON で出力')
  .option('--type <type>', 'あいまいな場合に項目タイプを指定: change|spec')
  .option('--no-interactive', '対話プロンプトを無効化')
  // change-only flags
  .option('--deltas-only', '差分のみ表示（JSON のみ、変更）')
  .option('--requirements-only', '--deltas-only の別名（非推奨、変更）')
  .option('--diff', '仕様の差分を要件ごとに表示（変更）')
  // spec-only flags
  .option('--requirements', 'JSON のみ: 要件のみ表示（シナリオを除外）')
  .option('--no-scenarios', 'JSON のみ: シナリオ内容を除外')
  .option('-r, --requirement <id>', 'JSON のみ: ID（1 始まり）で特定要件を表示')
  .option('--store <id>', STORE_OPTION_DESCRIPTION)
  // Explicit registration required: allowUnknownOption would otherwise
  // silently swallow --store-path instead of rejecting it deliberately.
  .addOption(hiddenStorePathOption())
  // allow unknown options to pass-through to underlying command implementation
  .allowUnknownOption(true)
  .action(async (itemName?: string, options?: { json?: boolean; type?: string; noInteractive?: boolean; [k: string]: any }) => {
    try {
      const { ShowCommand } = await import('../commands/show.js');
      const showCommand = new ShowCommand();
      await showCommand.execute(itemName, options ?? {});
    } catch (error) {
      await failWithError(error, { enabled: options?.json, fallbackCode: 'show_error' });
      process.exit(1);
    }
  });

// Feedback command
program
  .command('feedback <message>')
  .description('OpenSpec へのフィードバックを送信')
  .option('--body <text>', 'フィードバックの詳細説明')
  .action(async (message: string, options?: { body?: string }) => {
    try {
      const { FeedbackCommand } = await import('../commands/feedback.js');
      const feedbackCommand = new FeedbackCommand();
      await feedbackCommand.execute(message, options);
    } catch (error) {
      await failWithError(error);
      process.exit(1);
    }
  });

// Completion command with subcommands
const completionCmd = program
  .command('completion')
  .description('OpenSpec CLI のシェル補完を管理');

completionCmd
  .command('generate [shell]')
  .description('シェルの補完スクリプトを生成して標準出力に書き出す')
  .action(async (shell?: string) => {
    try {
      const { CompletionCommand } = await import('../commands/completion.js');
      const completionCommand = new CompletionCommand();
      await completionCommand.generate({ shell });
    } catch (error) {
      await failWithError(error);
      process.exit(1);
    }
  });

completionCmd
  .command('install [shell]')
  .description('シェル用補完スクリプトをインストール')
  .option('--verbose', 'インストールの詳細を表示')
  .action(async (shell?: string, options?: { verbose?: boolean }) => {
    try {
      const { CompletionCommand } = await import('../commands/completion.js');
      const completionCommand = new CompletionCommand();
      await completionCommand.install({ shell, verbose: options?.verbose });
    } catch (error) {
      await failWithError(error);
      process.exit(1);
    }
  });

completionCmd
  .command('uninstall [shell]')
  .description('シェル用補完スクリプトをアンインストール')
  .option('-y, --yes', '確認プロンプトをスキップ')
  .action(async (shell?: string, options?: { yes?: boolean }) => {
    try {
      const { CompletionCommand } = await import('../commands/completion.js');
      const completionCommand = new CompletionCommand();
      await completionCommand.uninstall({ shell, yes: options?.yes });
    } catch (error) {
      await failWithError(error);
      process.exit(1);
    }
  });

// Hidden command for machine-readable completion data
program
  .command('__complete <type>', { hidden: true })
  .description('機械可読形式で補完データを出力（内部用）')
  .action(async (type: string) => {
    try {
      const { CompletionCommand } = await import('../commands/completion.js');
      const completionCommand = new CompletionCommand();
      await completionCommand.complete({ type });
    } catch (error) {
      // Silently fail for graceful shell completion experience
      process.exitCode = 1;
    }
  });

// ═══════════════════════════════════════════════════════════
// Workflow Commands (formerly experimental)
// ═══════════════════════════════════════════════════════════

// Status command
program
  .command('status')
  .description('変更のアーティファクト完了状況を表示')
  .option('--change <id>', '完了状況を表示する変更名')
  .option('--all', 'アクティブなすべての変更の完了状況を表示')
  .option('--schema <name>', 'スキーマを上書き（config.yaml から自動検出）')
  .option('--json', 'JSON で出力')
  .option('--store <id>', STORE_OPTION_DESCRIPTION)
  .addOption(hiddenStorePathOption())
  .action(async (options: StatusOptions) => {
    try {
      const { statusCommand } = await import('../commands/workflow/status.js');
      await statusCommand(options);
    } catch (error) {
      await failWithError(error, {
        enabled: options.json,
        // バッチでは null 値を含む形にする。単一変更の失敗形式は既存契約なので、
        // payload を追加しない。
        payload: options.all
          ? (await import('../commands/workflow/status.js')).BATCH_STATUS_FAILURE_PAYLOAD
          : undefined,
        fallbackCode: 'change_error',
      });
      process.exit(1);
    }
  });

// Instructions command
program
  .command('instructions [artifact]')
  .description('アーティファクトの作成や変更の作成・適用・アーカイブに必要な補足付き指示を出力')
  .option('--change <id>', '変更名')
  .option('--schema <name>', 'スキーマを上書き（config.yaml から自動検出）')
  .option('--preset <name>', 'create で使うリンク済みプリセット（既定値は最初にリンクしたもの）')
  .option('--json', 'JSON で出力')
  .option('--store <id>', STORE_OPTION_DESCRIPTION)
  .addOption(hiddenStorePathOption())
  .action(async (artifactId: string | undefined, options: InstructionsOptions) => {
    try {
      const {
        applyInstructionsCommand,
        archiveInstructionsCommand,
        createInstructionsCommand,
        instructionsCommand,
      } = await import('../commands/workflow/instructions.js');
      // Workflow instruction surfaces are reserved command branches, not artifacts.
      // `create` に --change を指定した場合はアーティファクトを読み取る。
      // カスタムスキーマでは同名のアーティファクトを定義できる。
      const isCreate = artifactId === 'create' && !options.change;
      if (options.preset !== undefined && !isCreate) {
        throw new Error(
          '--preset は openspec instructions create でのみ使用できます。既存の変更にはすでにプリセットまたはスキーマが設定されています。'
        );
      }
      if (isCreate) {
        await createInstructionsCommand(options);
      } else if (artifactId === 'apply') {
        await applyInstructionsCommand(options);
      } else if (artifactId === 'archive') {
        await archiveInstructionsCommand(options);
      } else {
        await instructionsCommand(artifactId, options);
      }
    } catch (error) {
      await failWithError(error, { enabled: options.json, fallbackCode: 'change_error' });
      process.exit(1);
    }
  });

// ライフサイクルコマンド
const lifecycleCmd = program
  .command('lifecycle')
  .description('ワークフローのフックに設定したライフサイクルアクションを確認');

lifecycleCmd
  .command('actions')
  .description('ライフサイクルアクションをフックごとに表示（読み取り専用）')
  .option('--at <hook>', '指定したフックのアクションをトリガー順に表示')
  .option('--json', 'JSON で出力')
  .option('--store <id>', STORE_OPTION_DESCRIPTION)
  .addOption(hiddenStorePathOption())
  .action(async (options: LifecycleActionsOptions) => {
    try {
      const { lifecycleActionsCommand } = await import('../commands/lifecycle.js');
      await lifecycleActionsCommand(options);
    } catch (error) {
      await failWithError(error, {
        enabled: options.json,
        payload: options.at !== undefined ? { hook: options.at } : undefined,
        fallbackCode: 'lifecycle_error',
      });
      process.exit(1);
    }
  });

// Templates command
program
  .command('templates')
  .description('スキーマ内のアーティファクトのテンプレートパスを表示')
  .option('--schema <name>', `使用するスキーマ（デフォルト: ${DEFAULT_SCHEMA}）`)
  .option('--json', 'アーティファクト ID からテンプレートパスへの対応を JSON で出力')
  .action(async (options: TemplatesOptions) => {
    try {
      const { templatesCommand } = await import('../commands/workflow/templates.js');
      await templatesCommand(options);
    } catch (error) {
      await failWithError(error);
      process.exit(1);
    }
  });

// Schemas command
program
  .command('schemas')
  .description('利用可能なワークフロースキーマを説明付きで一覧表示')
  .option('--json', 'JSON で出力（エージェント向け）')
  .option('--store <id>', STORE_OPTION_DESCRIPTION)
  .addOption(hiddenStorePathOption())
  .action(async (options: SchemasOptions) => {
    try {
      const { schemasCommand } = await import('../commands/workflow/schemas.js');
      await schemasCommand(options);
    } catch (error) {
      await failWithError(error, {
        enabled: options.json,
        payload: { schemas: [], root: null },
        fallbackCode: 'schemas_error',
      });
      process.exit(1);
    }
  });

// New command group with change subcommand
const newCmd = program.command('new').description('新規項目を作成');

newCmd
  .command('change <name>')
  .description('新しい変更ディレクトリを作成')
  .option('--description <text>', 'README.md に追加する説明')
  .option('--goal <text>', '変更に保存する任意の目標メタデータ')
  .option('--preset <name>', '使用するリンク済みプリセット（既定値は最初にリンクしたもの）')
  .option('--schema <name>', `プリセットを使わずに指定するワークフロースキーマ（デフォルト: ${DEFAULT_SCHEMA}）`)
  .option('--json', 'JSON で出力')
  .option('--store <id>', STORE_OPTION_DESCRIPTION)
  .addOption(hiddenStorePathOption())
  // Removed options kept registered (hidden) so users get a deliberate
  // explanation instead of a generic unknown-option error.
  .addOption(new Option('--initiative <id>', 'サポート終了').hideHelp())
  .addOption(new Option('--areas <names>', 'サポート終了').hideHelp())
  .action(async (name: string, options: NewChangeOptions) => {
    try {
      const { newChangeCommand } = await import('../commands/workflow/new-change.js');
      await newChangeCommand(name, options);
    } catch (error) {
      await failWithError(error);
      process.exit(1);
    }
  });

export { program };

export function runCli(argv = process.argv): void {
  program.parse(argv);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli();
}
