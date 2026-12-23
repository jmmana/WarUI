/** The command methods: thin calls into the `commands` feature. */
import { loadFeature } from '../../base/features.js';
import { MarkdownEditorContentPropertiesBase } from './markdown-editor-base-content-properties.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import type * as Commands from './features/commands.js';
import type { MdCommandRegistry } from './md-command-registry.js';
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

  /** The loaded feature; asking while it is away starts the download. */
  private get commands(): typeof Commands | undefined {
    const loaded = this.feature<typeof Commands>('commands');
    if (!loaded) void loadFeature(this, 'commands');
    return loaded;
  }

  private async loadCommandCall<T>(run: (api: typeof Commands) => T): Promise<T | undefined> {
    const api =
      this.feature<typeof Commands>('commands') ??
      (await loadFeature<typeof Commands>(this, 'commands'));
    return api && (await run(api));
  }

  private updateCommandTable(change: (registry: MdCommandRegistry) => void): void {
    const api = this.feature<typeof Commands>('commands');
    if (api) return change(api.getRegistry(this.editor));
    getMarkdownEditorInternals(this).commandQueue.push(change);
    void this.loadCommandCall((loaded) => loaded.getRegistry(this.editor));
  }

  /** Runs a command; resolves with what happened. */
  async execute(
    id: string,
    args?: unknown,
    options?: WarMarkdownEditorCommandOptions,
  ): Promise<WarMarkdownEditorCommandResult> {
    const result = await this.loadCommandCall((api) =>
      api.handleCommand(this.editor, api.getRegistry(this.editor), id, args, options),
    );
    return result ?? { ok: false, changed: false, reason: 'not-ready' };
  }

  /** Whether a command can run now; false while the commands are loading. */
  canExecute(id: string): boolean {
    const api = this.commands;
    return !!api && api.isCommandEnabled(this.editor, api.getRegistry(this.editor), id);
  }

  /** The pressed state of a toggle command. */
  queryState(id: string): boolean | 'mixed' | undefined {
    return this.getActiveStates()[id];
  }

  /** The pressed state of every toggle command; empty while loading. */
  getActiveStates(): Record<string, boolean | 'mixed'> {
    return this.commands?.getStates(this.editor) ?? {};
  }

  registerCommand(
    command: WarMarkdownEditorCommand,
    options?: { override?: boolean },
  ): void {
    this.updateCommandTable((registry) => registry.register(command, options));
  }

  unregisterCommand(id: string): void {
    this.updateCommandTable((registry) => registry.unregister(id));
  }

  wrapCommand(id: string, wrapper: WarMarkdownEditorCommandWrapper): void {
    this.updateCommandTable((registry) => registry.wrap(id, wrapper));
  }

  resetCommand(id: string): void {
    this.updateCommandTable((registry) => registry.reset(id));
  }

  getCommand(id: string): WarMarkdownEditorCommandInfo | undefined {
    return this.commands?.getRegistry(this.editor).get(id);
  }

  listCommands(): WarMarkdownEditorCommandInfo[] {
    return this.commands?.getRegistry(this.editor).list() ?? [];
  }

  /** Runs `fn` so that its edits undo as one step, and none stay if it throws. */
  async transaction(fn: () => unknown): Promise<void> {
    await this.loadCommandCall((api) => api.handleTransaction(this.editor, fn));
  }

  async beginUndoGroup(): Promise<void> {
    await this.loadCommandCall((api) => api.openGroup(this.editor));
  }

  async endUndoGroup(): Promise<void> {
    await this.loadCommandCall((api) => api.closeGroup(this.editor));
  }
}
