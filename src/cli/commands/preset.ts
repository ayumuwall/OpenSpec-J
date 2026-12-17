import { Command } from 'commander';

export function registerPresetCommand(program: Command): void {
  const preset = program
    .command('preset')
    .description('プロジェクトにプリセットをリンク')
    .configureHelp({ ...program.configureHelp(), subcommandTerm: (command) => `${command.name()} ${command.usage()}` });

  // Commander only lets the last argument repeat, so the presets and the repo
  // or path are parsed as one argument.
  preset
    .command('add [preset-and-repo-or-path...]')
    .usage('<preset...> <repo-or-path>')
    .description('リポジトリまたはローカルフォルダのプリセットにリンク')
    .action(async (args: string[]) => {
      const { presetAddCommand } = await import('../../commands/preset.js');
      await presetAddCommand(args);
    });

  preset
    .command('update [repo]')
    .usage('[repo]')
    .description('リンク済みのプリセットを各リポジトリの最新コミットに更新')
    .action(async (repo?: string) => {
      const { presetUpdateCommand } = await import('../../commands/preset.js');
      await presetUpdateCommand(repo);
    });

  preset
    .command('extract <preset> <path>')
    .usage('<preset> <path>')
    .description("プロジェクトの設定を新しいプリセットに移す")
    .action(async (name: string, folder: string) => {
      const { presetExtractCommand } = await import('../../commands/preset.js');
      await presetExtractCommand(name, folder);
    });
}
