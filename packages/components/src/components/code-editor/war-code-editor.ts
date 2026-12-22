import { html, type PropertyDeclarations } from 'lit';
import { en } from '@warlockcode/warui-core/i18n/messages/code-editor';
import { handleInternalsReport } from '../../functions/form/handle-internals-report.js';
import { isInternalsValid } from '../../functions/form/is-internals-valid.js';
import { featureModule, loadFeature } from '../../base/features.js';
import { watchLocale } from '../../base/locale-watch.js';
import { registerMessages } from '../../base/messages.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { CodeEditorCommandsBase } from './code-editor-base-commands.js';
import { codeEditorFeatures } from './code-editor-features.js';
import { codeEditorStyles } from './code-editor-styles.js';
import { getEditorText } from './code-editor-text.js';
import { renderEditor, type CodeEditorView } from './code-editor-template.js';

registerMessages('code-editor', 'en', en);

export type * from './code-editor-types.js';

/**
 * Code editor for queries and small scripts: syntax colours, line numbers,
 * editing commands, find and replace, autocomplete and diagnostics, each
 * loaded when used. It never runs the text. Spanish texts:
 * `@warlockcode/warui/locales/es`.
 *
 * Keyboard: Tab indents; press Escape then Tab (or Ctrl+M) to leave the editor.
 * @tag war-code-editor
 *
 * @slot toolbar - Content above the text, such as a Run button.
 * @csspart base - The frame.
 * @csspart surface - The text area and its decoration layer.
 * @csspart input - The native textarea.
 * @csspart layer - The painted lines.
 * @csspart line - One painted line (also `active`).
 * @csspart line-number - The number of a line.
 * @csspart status - Line, column and the keyboard hint.
 * @csspart find - The find and go-to-line bar.
 * @csspart completions - The suggestion list.
 * @csspart completion - One suggestion (also `active`).
 * @csspart problems - The diagnostics list.
 * @csspart problem - One diagnostic.
 * @cssprop --war-code-editor-font
 * @cssprop --war-code-editor-background
 * @cssprop --war-code-editor-color
 * @cssprop --war-code-editor-border-color
 * @cssprop --war-code-editor-radius
 * @cssprop --war-code-editor-gutter-background
 * @cssprop --war-code-editor-gutter-color
 * @cssprop --war-code-editor-active-line
 * @cssprop --war-code-editor-match
 * @cssprop --war-code-editor-token-keyword
 * @fires {CustomEvent<{value: string}>} war-input - The user changed the text.
 * @fires {CustomEvent<{value: string}>} war-change - The user left the field after a change.
 * @fires {CustomEvent<WarCodeEditorRunDetail>} war-run - Ctrl/Cmd+Enter or `run()`.
 * @fires {CustomEvent<WarCodeEditorFormatDetail>} war-format - `format()` finished.
 * @fires {CustomEvent<{diagnostic: WarCodeEditorDiagnostic}>} war-diagnostic-select - A diagnostic was chosen.
 */
export class WarCodeEditor extends CodeEditorCommandsBase {
  static override styles = [WarElement.styles, codeEditorStyles];

  static override features = codeEditorFeatures;

  static override properties: PropertyDeclarations = {
    caret: { state: true },
  };

  declare protected caret: { line: number; column: number };

  /** @internal */
  focusValue = '';

  #customMessage = '';

  constructor() {
    super();
    this.caret = { line: 1, column: 1 };
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
  }

  override focus(options?: FocusOptions): void {
    this.#getInput()?.focus(options);
  }

  /** Marks the field invalid with a message of the application; empty clears it. */
  setCustomValidity(message: string): void {
    this.#customMessage = message;
    this.#syncValidity();
    this.requestUpdate();
  }

  get validity(): ValidityState | undefined {
    return this.internals?.validity;
  }

  get validationMessage(): string {
    return this.internals?.validationMessage ?? '';
  }

  /** Checks the constraints and fires `invalid` when they fail. */
  checkValidity(): boolean {
    this.#syncValidity();
    return isInternalsValid(this.internals) ?? true;
  }

  /** Checks the constraints and shows the browser message. */
  reportValidity(): boolean {
    this.#syncValidity();
    return handleInternalsReport(this.internals) ?? true;
  }

  #syncValidity(): void {
    const isMissing = this.required && !this.value;
    const message =
      this.#customMessage ||
      (isMissing ? getEditorText(this, 'codeEditorRequired') : '');
    this.setValidity(
      { valueMissing: isMissing, customError: !!this.#customMessage },
      message,
      this.#getInput() ?? undefined,
    );
  }

  #getInput(): HTMLTextAreaElement | null {
    return this.renderRoot?.querySelector('textarea') ?? null;
  }

  /** Takes the text of an edit made by the user. */
  #applyText(text: string): void {
    if (text === this.value) return;
    this.value = text;
    this.emit('input', { value: text });
  }

  /** Hands a key to the commands; one that arrives before them waits. */
  #handleKey(event: KeyboardEvent): void {
    const commands = featureModule<typeof import('./features/commands.js')>(
      this,
      'commands',
    );
    const host = this as unknown as Parameters<
      typeof import('./features/commands.js').handleKey
    >[0];
    if (commands) return commands.handleKey(host, event);
    const isMod = event.ctrlKey || event.metaKey;
    // Shortcuts the browser would take for itself while the code loads.
    if (event.key !== 'F8' && !(isMod && /^(?:Enter|[fhg])$/.test(event.key)))
      return;
    event.preventDefault();
    void this.useFeature('commands').then((module) =>
      module?.handleKey(host, event),
    );
  }

  override update(changed: Map<string, unknown>): void {
    super.update(changed);
    const input = this.#getInput();
    const text = String(this.value ?? '').replace(/\r\n?/g, '\n');
    if (input && input.value !== text) input.value = text;
  }

  override updated(changed: Map<string, unknown>): void {
    this.#syncValidity();
    super.updated(changed);
  }

  /** The members the template reads. */
  #getView(): CodeEditorView {
    const sizes = [
      ['--height', this.height],
      ['--min-height', this.minHeight],
      ['--max-height', this.maxHeight],
    ]
      .filter(([, value]) => value)
      .map(([name, value]) => `${name}:${value}`)
      .join(';');
    return {
      host: this,
      label: this.#getLabel(),
      placeholder: this.placeholder,
      required: this.required,
      readOnly: this.readOnly,
      isDisabled: this.effectivelyDisabled,
      isInvalid: !!this.#customMessage,
      wrap: this.wrap,
      tabSize: this.tabSize,
      tabMovesFocus: this.tabMovesFocus,
      lines: String(this.value ?? '').split('\n').length,
      sizes,
      caret: this.caret,
      isLoadFailed: this.isLoadFailed,
      handleInput: (event) =>
        this.#applyText((event.target as HTMLTextAreaElement).value),
      handleChange: () => this.emit('change', { value: this.value }),
      handleKeydown: (event) => this.#handleKey(event),
      handleFocus: () => {
        this.focusValue = this.#getInput()?.value ?? '';
        void loadFeature(this, 'commands');
        if (!this.readOnly) void loadFeature(this, 'editing');
      },
      handleRetry: () => this.handleRetry(),
    };
  }

  #getLabel(): string {
    const labels = Array.from(this.internals?.labels ?? [], (node) =>
      node.textContent?.trim(),
    ).join(' ');
    return this.label || labels || getEditorText(this, 'codeEditorLabel');
  }

  override render() {
    return html`${renderEditor(this.#getView())}`;
  }
}

defineWarElement('code-editor', WarCodeEditor);

declare global {
  interface HTMLElementTagNameMap {
    'war-code-editor': WarCodeEditor;
  }
}
