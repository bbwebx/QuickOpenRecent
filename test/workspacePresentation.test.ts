import * as assert from 'node:assert/strict';
import * as vscode from 'vscode';

import {
  formatUri,
  getWorkspacePresentation,
} from '../src/workspacePresentation';

suite('Workspace presentation', () => {
  test('describes an empty window', () => {
    assert.deepEqual(getWorkspacePresentation({}), {
      hasWorkspace: false,
      name: 'Open Recent',
      tooltip: 'Open a recent folder or workspace',
    });
  });

  test('uses the folder name and local path for a single folder', () => {
    const uri = vscode.Uri.file('/tmp/quick-open-recent');

    assert.deepEqual(
      getWorkspacePresentation({
        workspaceFolders: [{ name: 'quick-open-recent', uri }],
      }),
      {
        hasWorkspace: true,
        name: 'quick-open-recent',
        tooltip: `Open Recent\n${uri.fsPath}`,
      },
    );
  });

  test('uses the VS Code workspace name and saved workspace path', () => {
    const workspaceFile = vscode.Uri.file('/tmp/example.code-workspace');

    assert.deepEqual(
      getWorkspacePresentation({
        name: 'Example',
        workspaceFile,
        workspaceFolders: [
          { name: 'one', uri: vscode.Uri.file('/tmp/one') },
          { name: 'two', uri: vscode.Uri.file('/tmp/two') },
        ],
      }),
      {
        hasWorkspace: true,
        name: 'Example',
        tooltip: `Open Recent\n${workspaceFile.fsPath}`,
      },
    );
  });

  test('describes an untitled workspace without a fake local path', () => {
    assert.deepEqual(
      getWorkspacePresentation({
        name: 'Untitled (Workspace)',
        workspaceFile: vscode.Uri.parse('untitled:12345'),
        workspaceFolders: [
          { name: 'one', uri: vscode.Uri.file('/tmp/one') },
          { name: 'two', uri: vscode.Uri.file('/tmp/two') },
        ],
      }),
      {
        hasWorkspace: true,
        name: 'Untitled (Workspace)',
        tooltip: 'Open Recent\nUntitled (Workspace) · 2 folders',
      },
    );
  });

  test('preserves remote URI schemes', () => {
    const uri = vscode.Uri.parse(
      'vscode-remote://ssh-remote+example/home/user/project',
    );

    assert.equal(formatUri(uri), uri.toString(true));
  });
});
