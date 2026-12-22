import type { PropertyDeclarations } from 'lit';
import { loadFeature } from '../../base/features.js';
import type { CodeEditorHost } from './code-editor-bridge.js';
import { CodeEditorPropertiesBase } from './code-editor-base-properties.js';

/** What the feature modules export for the public methods. */
interface CommandModules {
  search: {
    openFind(host: CodeEditorHost, isReplace: boolean): void;
    openGoToLine(host: CodeEditorHost): void;
  };
  diagnostics: { applyDiagnosticStep(host: CodeEditorHost, step: number): void };
  format: { applyFormat(host: CodeEditorHost): boolean };
  editing: {
    applyHistory(host: CodeEditorHost, step: number): void;
    applyInsertion(host: CodeEditorHost, text: string): void;
  };
  complete: { openCompletions(host: CodeEditorHost): void };
  view: object;
  commands: {
    handleKey(host: CodeEditorHost, event: KeyboardEvent): void;
    handleRun(host: CodeEditorHost): void;
    getSelection(host: CodeEditorHost): string;
    applyGoToLine(
      host: CodeEditorHost,
      line: number,
      column: number,
    ): Promise<void>;
  };
}

/** The public methods; each one loads its code on the first call. */
export abstract class CodeEditorCommandsBase extends CodeEditorPropertiesBase {
  static override properties: PropertyDeclarations = {
    isLoadFailed: { state: true },
  };

  declare protected isLoadFailed: boolean;
  #failed: (keyof CommandModules)[] = [];

  constructor() {
    super();
    this.isLoadFailed = false;
  }

  /** Loads features and resolves with the module of the first one. */
  /** @internal */
  async useFeature<K extends keyof CommandModules>(
    name: K,
    ...also: (keyof CommandModules)[]
  ): Promise<CommandModules[K] | undefined> {
    const names = [...also, name];
    const modules = await Promise.all(
      names.map((each) => loadFeature<object>(this, each)),
    );
    this.#failed = names.filter((_name, i) => !modules[i]);
    this.isLoadFailed = this.#failed.length > 0;
    if (this.isLoadFailed) return undefined;
    await this.updateComplete;
    return modules.at(-1) as CommandModules[K];
  }

  /** Tries again to load the parts that failed. */
  handleRetry(): void {
    const [first, ...rest] = this.#failed;
    if (first) void this.useFeature(first, ...rest);
  }

  get #host(): CodeEditorHost {
    return this as unknown as CodeEditorHost;
  }

  /** The selected text; empty when nothing is selected. */
  async getSelectedText(): Promise<string> {
    const module = await this.useFeature('commands');
    return module?.getSelection(this.#host) ?? '';
  }

  /** Asks the application to run the text: fires `war-run`. */
  async run(): Promise<void> {
    const module = await this.useFeature('commands');
    module?.handleRun(this.#host);
  }

  /** Formats SQL or JSON text; resolves false when nothing could be formatted. */
  async format(): Promise<boolean> {
    const module = await this.useFeature('format', 'editing');
    return module?.applyFormat(this.#host) ?? false;
  }

  /** Opens the find bar, with the replace field when asked. */
  async openFind(isReplace = false): Promise<void> {
    const module = await this.useFeature('search', 'editing', 'view');
    module?.openFind(this.#host, isReplace);
  }

  /** Opens the "go to line" field. */
  async openGoToLine(): Promise<void> {
    const module = await this.useFeature('search', 'view');
    module?.openGoToLine(this.#host);
  }

  /** Puts the caret on a line and column (both from 1) and scrolls there. */
  async goToLine(line: number, column = 1): Promise<void> {
    const module = await this.useFeature('commands');
    await module?.applyGoToLine(this.#host, line, column);
  }

  /** Moves to the next diagnostic. */
  async nextDiagnostic(): Promise<void> {
    const module = await this.useFeature('diagnostics', 'view');
    module?.applyDiagnosticStep(this.#host, 1);
  }

  /** Moves to the previous diagnostic. */
  async previousDiagnostic(): Promise<void> {
    const module = await this.useFeature('diagnostics', 'view');
    module?.applyDiagnosticStep(this.#host, -1);
  }

  /** Opens the suggestion list at the caret. */
  async showCompletions(): Promise<void> {
    if (!this.completions) return;
    const module = await this.useFeature('complete', 'view');
    module?.openCompletions(this.#host);
  }

  /** Writes text over the selection, as one undo step. */
  async insertText(text: string): Promise<void> {
    const module = await this.useFeature('editing');
    module?.applyInsertion(this.#host, text);
  }

  /** Undoes the last edit. */
  async undo(): Promise<void> {
    const module = await this.useFeature('editing');
    module?.applyHistory(this.#host, -1);
  }

  /** Redoes the last undone edit. */
  async redo(): Promise<void> {
    const module = await this.useFeature('editing');
    module?.applyHistory(this.#host, 1);
  }
}
