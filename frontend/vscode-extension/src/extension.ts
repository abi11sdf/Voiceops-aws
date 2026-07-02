import * as vscode from 'vscode';
import { ChatPanel } from './chatPanel';

export function activate(context: vscode.ExtensionContext) {
  console.log('VoiceOps AI is now active');

  const openChat = vscode.commands.registerCommand('voiceops.openChat', () => {
    ChatPanel.createOrShow(context.extensionUri, context);
  });

  context.subscriptions.push(openChat);

  // Auto-open on activation
  ChatPanel.createOrShow(context.extensionUri, context);
}

export function deactivate() {}
