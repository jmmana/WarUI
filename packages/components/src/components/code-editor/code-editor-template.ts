import { html, type TemplateResult } from 'lit';
import { renderFeature } from '../../base/features.js';
import type { EditorBridge } from './code-editor-bridge.js';

/** What the core template reads from the editor and calls on it. */
export interface CodeEditorView {
  host: HTMLElement & { requestUpdate(): void };
  bridge: EditorBridge;
  label: string;
  placeholder: string;
  required: boolean;
  readOnly: boolean;
  isDisabled: boolean;
  isInvalid: boolean;
  wrap: boolean;
  tabSize: number;
  tabMovesFocus: boolean;
  lines: number;
  sizes: string;
  caret: { line: number; column: number };
  isLoadFailed: boolean;
  handleInput(event: InputEvent): void;
  handleChange(): void;
  handleKeydown(event: KeyboardEvent): void;
  handleFocus(): void;
  handleCaret(): void;
  handleRetry(): void;
}

/** The text area that holds the text; everything painted over it is decoration. */
function renderInput(view: CodeEditorView): TemplateResult {
  return html`<textarea
    part="input"
    dir="ltr"
    rows=${view.lines}
    wrap=${view.wrap ? 'soft' : 'off'}
    spellcheck="false"
    autocomplete="off"
    autocapitalize="off"
    autocorrect="off"
    aria-label=${view.label}
    aria-describedby="hint"
    aria-invalid=${view.isInvalid ? 'true' : 'false'}
    aria-required=${view.required ? 'true' : 'false'}
    placeholder=${view.placeholder}
    ?readonly=${view.readOnly}
    ?disabled=${view.isDisabled}
    @input=${(e: InputEvent) => view.handleInput(e)}
    @change=${() => view.handleChange()}
    @keydown=${(e: KeyboardEvent) => view.handleKeydown(e)}
    @keyup=${() => view.handleCaret()}
    @pointerup=${() => view.handleCaret()}
    @selectionchange=${() => view.handleCaret()}
    @focus=${() => view.handleFocus()}
  ></textarea>`;
}

/** The line, column and the way out of the editor with the keyboard. */
function renderStatus(view: CodeEditorView): TemplateResult {
  const { bridge } = view;
  const hint = view.tabMovesFocus ? 'codeEditorTabMoves' : 'codeEditorTabHint';
  return html`<div class="status" part="status">
    <span>${bridge.text('codeEditorPosition', view.caret)}</span>
    <span id="hint">${view.readOnly ? '' : bridge.text(hint)}</span>
  </div>`;
}

/** The editor: toolbar slot, find bar, text surface, popups and status. */
export function renderEditor(view: CodeEditorView): TemplateResult {
  const { host, bridge } = view;
  return html`<div class="base" part="base">
    <slot name="toolbar"></slot>
    ${renderFeature(host, 'search', [])}
    <div
      class="surface"
      part="surface"
      dir="ltr"
      style="--digits:${String(view.lines).length};--tab:${view.tabSize};${view.sizes}"
    >
      ${renderInput(view)}
      <div class="layer" part="layer" aria-hidden="true"></div>
    </div>
    ${renderFeature(host, 'complete', [])} ${renderFeature(host, 'diagnostics', [])}
    ${
      view.isLoadFailed
        ? html`<div class="load-error" role="alert">
            ${bridge.text('codeEditorLoadError')}
            <button type="button" @click=${() => view.handleRetry()}>
              ${bridge.text('codeEditorRetry')}
            </button>
          </div>`
        : ''
    }
    ${renderStatus(view)}
    <div class="sr announce" role="status"></div>
  </div>`;
}
