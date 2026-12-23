/** The command methods: names and rules at once, running through a feature. */
import { loadFeature } from '../../base/features.js';
import { MarkdownEditorContentPropertiesBase } from './markdown-editor-base-content-properties.js';
import {
  getCommandInfo,
  getCommandList,
  isCommandEnabled,
  setCommand,
  setWrapper,
  updateCommandReset,
} from './markdown-editor-command-table.js';
import type * as Commands from './features/commands.js';
import type {
  WarMarkdownEditorCommand,
  WarMarkdownEditorCommandInfo,
  WarMarkdownEditorCommandOptions,
  WarMarkdownEditorCommandResult,
  WarMarkdownEditorCommandWrapper,
} from './markdown-editor-command-types.js';
import type { WarMarkdownEditor } from './war-markdown-editor.js';

/** Commands of the markdown editor: run, query, register and group them. */
export class MarkdownEditorCommandsBase extends MarkdownEditorContentPropertiesBase {
  private get editor(): WarMarkdownEditor {
    return this as unknown as WarMarkdownEditor;
  }

  private async loadCommandCall<T>(run: (api: typeof Commands) => T): Promise<T | undefined> {
    const api =
      this.feature<typeof Commands>('commands') ??
      (await loadFeature<typeof Commands>(this, 'commands'));
    return api && (await run(api));
  }

  /** Runs a command; resolves with what happened. */
  async execute(
    id: string,
    args?: unknown,
    options?: WarMarkdownEditorCommandOptions,
  ): Promise<WarMarkdownEditorCommandResult> {
    const result = await this.loadCommandCall((api) =>
      api.handleCommand(this.editor, id, args, options),
    );
    return result ?? { ok: false, changed: false, reason: 'not-ready' };
  }

  /** Whether a command can run now. */
  canExecute(id: string): boolean {
    return isCommandEnabled(this.editor, id);
  }

  /** The pressed state of a toggle command. */
  async queryState(id: string): Promise<boolean | 'mixed' | undefined> {
    return (await this.getActiveStates())[id];
  }

  /** The pressed state of every toggle command. */
  async getActiveStates(): Promise<Record<string, boolean | 'mixed'>> {
    return (await this.loadCommandCall((api) => api.getStates(this.editor))) ?? {};
  }

  getCommand(id: string): WarMarkdownEditorCommandInfo | undefined {
    return getCommandInfo(this.editor, id);
  }

  listCommands(): WarMarkdownEditorCommandInfo[] {
    return getCommandList(this.editor);
  }

  registerCommand(
    command: WarMarkdownEditorCommand,
    options?: { override?: boolean },
  ): void {
    setCommand(this.editor, command, options);
    this.requestUpdate();
  }

  unregisterCommand(id: string): void {
    updateCommandReset(this.editor, id, false);
    this.requestUpdate();
  }

  wrapCommand(id: string, wrapper: WarMarkdownEditorCommandWrapper): void {
    setWrapper(this.editor, id, wrapper);
    this.requestUpdate();
  }

  resetCommand(id: string): void {
    updateCommandReset(this.editor, id, true);
    this.requestUpdate();
  }

  /** Runs `fn` so that its edits undo as one step, and none stay if it throws. */
  async transaction(fn: () => unknown): Promise<void> {
    await this.loadCommandCall((api) => api.handleTransaction(this.editor, fn));
  }

  async beginUndoGroup(): Promise<void> {
    await this.loadCommandCall((api) => api.openGroup(this.editor, true));
  }

  async endUndoGroup(): Promise<void> {
    await this.loadCommandCall((api) => api.closeGroup(this.editor));
  }
}
