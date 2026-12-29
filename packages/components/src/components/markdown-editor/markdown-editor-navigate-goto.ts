/** The go to line bar: one field that takes `line` or `line:column`. */
import { html, nothing } from 'lit';
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import { applyGoToLine } from './markdown-editor-navigate-lines.js';
import { getNavigateMessage } from './markdown-editor-navigate-messages.js';
import { getNavigateState } from './markdown-editor-navigate-state.js';
import { getSelection } from './markdown-editor-value.js';

/** Opens the bar with the caret's line, and focuses the field. */
export async function openGoToBar(editor: MarkdownEditorHost): Promise<void> {
  const state = getNavigateState(editor);
  if (!state.isGotoOpen)
    state.returnFocus =
      ((editor.renderRoot as ShadowRoot).activeElement as HTMLElement | null) ??
      undefined;
  state.isGotoOpen = true;
  state.isGotoInvalid = false;
  state.gotoValue = String(
    editor.text.slice(0, getSelection(editor).start).split('\n').length,
  );
  editor.requestUpdate();
  await editor.updateComplete;
  const input =
    editor.renderRoot.querySelector<HTMLInputElement>('.goto input');
  input?.focus();
  input?.select();
}

/** Closes the bar; `isReturning` gives the focus back to where it was. */
function closeGoToBar(editor: MarkdownEditorHost, isReturning: boolean): void {
  const state = getNavigateState(editor);
  state.isGotoOpen = false;
  editor.requestUpdate();
  if (!isReturning) return;
  if (state.returnFocus?.isConnected) state.returnFocus.focus();
  else editor.focus();
}

/** Jumps to what the field says; anything but a line of the document keeps the bar open. */
async function handleSubmit(
  editor: MarkdownEditorHost,
  event: Event,
): Promise<void> {
  event.preventDefault();
  const state = getNavigateState(editor);
  const found = /^\s*(\d+)\s*(?::\s*(\d+)\s*)?$/.exec(state.gotoValue);
  const line = Number(found?.[1]);
  if (!(line >= 1 && line <= editor.getLineCount())) {
    state.isGotoInvalid = true;
    editor.requestUpdate();
    return;
  }
  closeGoToBar(editor, false);
  await applyGoToLine(editor, line, Number(found![2] ?? 1));
}

/** The labelled field, and what is wrong with it. */
function renderGoToField(editor: MarkdownEditorHost) {
  const state = getNavigateState(editor);
  const total = editor.getLineCount();
  return html`<label
      >${getNavigateMessage(editor, 'gotoLabel', { total })}
      <input
        type="text"
        inputmode="numeric"
        aria-invalid=${state.isGotoInvalid ? 'true' : 'false'}
        aria-describedby="goto-error"
        .value=${state.gotoValue}
        @input=${(event: Event) => {
          state.gotoValue = (event.target as HTMLInputElement).value;
          state.isGotoInvalid = false;
          editor.requestUpdate();
        }}
    /></label>
    <span id="goto-error" class="goto-error" role="alert"
      >${
        state.isGotoInvalid
          ? getNavigateMessage(editor, 'gotoInvalid', { total })
          : ''
      }</span
    >`;
}

/** The bar, or nothing while it is closed. */
export function renderGoToBar(editor: MarkdownEditorHost) {
  if (!getNavigateState(editor).isGotoOpen) return nothing;
  return html`<form
    class="find goto"
    part="goto"
    novalidate
    @submit=${(event: Event) => handleSubmit(editor, event)}
    @keydown=${(event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      closeGoToBar(editor, true);
    }}
  >
    <div class="find-row">
      ${renderGoToField(editor)}
      <button type="submit" class="find-button">
        ${getNavigateMessage(editor, 'gotoGo')}
      </button>
      <button
        type="button"
        class="find-button"
        aria-label=${getNavigateMessage(editor, 'gotoClose')}
        @click=${() => closeGoToBar(editor, true)}
      >
        ×
      </button>
    </div>
  </form>`;
}
