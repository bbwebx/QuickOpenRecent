import * as assert from 'node:assert/strict';
import * as vscode from 'vscode';

import { OPEN_RECENT_COMMAND, openRecent } from '../../src/extension';

suite('Quick Open Recent extension', () => {
  test('contributes Open Recent to an empty Explorer', () => {
    const extension = vscode.extensions.all.find(
      (candidate) => candidate.packageJSON.name === 'quick-open-recent',
    );

    assert.ok(extension, 'Extension should be available in the test host');
    assert.deepEqual(extension.packageJSON.contributes.viewsWelcome, [
      {
        view: 'workbench.explorer.emptyView',
        contents:
          '[Open Recent](command:quickOpenRecent.openRecent)\nOpen a recent folder or workspace.',
        when:
          'workbenchState == empty && config.quickOpenRecent.showInExplorer',
      },
    ]);
  });

  test('registers the public command when activated', async () => {
    const extension = vscode.extensions.all.find(
      (candidate) => candidate.packageJSON.name === 'quick-open-recent',
    );

    assert.ok(extension, 'Extension should be available in the test host');
    await extension.activate();

    const commands = await vscode.commands.getCommands(true);
    assert.ok(commands.includes(OPEN_RECENT_COMMAND));
  });

  test('forwards to the built-in Open Recent command', async () => {
    const calls: string[] = [];

    await openRecent({
      executeCommand: (command) => {
        calls.push(command);
        return Promise.resolve(undefined);
      },
      showErrorMessage: () => Promise.resolve(undefined),
    });

    assert.deepEqual(calls, ['workbench.action.openRecent']);
  });

  test('shows one controlled message when Open Recent fails', async () => {
    const messages: string[] = [];

    await openRecent({
      executeCommand: () => Promise.reject(new Error('internal details')),
      showErrorMessage: (message) => {
        messages.push(message);
        return Promise.resolve(undefined);
      },
    });

    assert.deepEqual(messages, [
      'Quick Open Recent could not open recent items.',
    ]);
  });

  test('reacts safely to Status Bar configuration changes', async () => {
    const configuration = vscode.workspace.getConfiguration(
      'quickOpenRecent',
    );
    const previousValue = configuration.inspect<boolean>(
      'showInStatusBar',
    )?.globalValue;

    try {
      await configuration.update(
        'showInStatusBar',
        false,
        vscode.ConfigurationTarget.Global,
      );
      await configuration.update(
        'showInStatusBar',
        true,
        vscode.ConfigurationTarget.Global,
      );
    } finally {
      await configuration.update(
        'showInStatusBar',
        previousValue,
        vscode.ConfigurationTarget.Global,
      );
    }
  });

});
