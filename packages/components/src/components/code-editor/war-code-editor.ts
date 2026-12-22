import { html, type PropertyDeclarations } from 'lit';
import { en } from '@warlockcode/warui-core/i18n/messages/code-editor';
import { handleInternalsReport } from '../../functions/form/handle-internals-report.js';
import { isInternalsValid } from '../../functions/form/is-internals-valid.js';
import { loadFeature } from '../../base/features.js';
import { watchLocale } from '../../base/locale-watch.js';
import { registerMessages } from '../../base/messages.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { CodeEditorCommandsBase } from './code-editor-base-commands.js';
import type { CodeEditorHost, EditorBridge } from './code-editor-bridge.js';
import { createBridge } from './code-editor-core-bridge.js';
import { codeEditorFeatures } from './code-editor-features.js';
import { handleEditorKey } from './code-editor-keys.js';
import { getLineColumn } from './code-editor-position.js';
import { codeEditorStyles } from './code-editor-styles.js';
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
  readonly bridge: EditorBridge = createBridge(
    this,
    (name, detail, cancelable = false) =>
      this.emit(name, detail, { cancelable }),
    (text) => this.#applyText(text),
  );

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
    this.bridge.input()?.focus(options);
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
      (isMissing ? this.bridge.text('codeEditorRequired') : '');
    this.setValidity(
      { valueMissing: isMissing, customError: !!this.#customMessage },
      message,
      this.bridge.input() ?? undefined,
    );
  }

  /** Takes the text of an edit made by the user. */
  #applyText(text: string): void {
    if (text === this.value) return;
    this.value = text;
    this.emit('input', { value: text });
    this.#syncCaret();
  }

  #syncCaret(): void {
    const { text, end } = this.bridge.state();
    const at = getLineColumn(text, end);
    const caret = { line: at.line + 1, column: at.column + 1 };
    if (caret.line === this.caret.line && caret.column === this.caret.column)
      return;
    this.caret = caret;
  }

  override updated(changed: Map<string, unknown>): void {
    const input = this.bridge.input();
    const text = String(this.value ?? '').replace(/\r\n?/g, '\n');
    if (input && input.value !== text) input.value = text;
    this.#syncValidity();
    super.updated(changed);
    this.bridge.paint();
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
      bridge: this.bridge,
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
      handleInput: (event) => {
        this.#applyText((event.target as HTMLTextAreaElement).value);
        for (const listen of this.bridge.editListeners)
          listen(event.inputType ?? '', event.data ?? '');
      },
      handleChange: () => this.emit('change', { value: this.value }),
      handleKeydown: (event) => handleEditorKey(this, this.bridge, event),
      handleFocus: () => {
        this.bridge.focusValue = this.bridge.input()?.value ?? '';
        if (!this.readOnly) void loadFeature(this, 'editing');
      },
      handleCaret: () => {
        this.#syncCaret();
        this.bridge.paint();
      },
      handleRetry: () => this.handleRetry(),
    };
  }

  #getLabel(): string {
    const labels = Array.from(this.internals?.labels ?? [], (node) =>
      node.textContent?.trim(),
    ).join(' ');
    return this.label || labels || this.bridge.text('codeEditorLabel');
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
