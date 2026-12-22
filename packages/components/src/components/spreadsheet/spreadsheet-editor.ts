/** Editing one cell, in place or in the formula bar. */
import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { live } from 'lit/directives/live.js';
import { cellKey } from '@warlockcode/warui-core/spreadsheet/address';
import { setCell, withContent } from '@warlockcode/warui-core/spreadsheet/editing';
import { entryText, parseEntry } from '@warlockcode/warui-core/spreadsheet/input';
import { blockStyle } from './spreadsheet-cells.js';
import { nextShown } from './spreadsheet-layout.js';
import type { SpreadsheetUi } from './spreadsheet-ui.js';

export type Move = 'down' | 'up' | 'next' | 'previous' | 'stay';

/** What the editor or the formula bar shows for the active cell. */
export function activeText(ui: SpreadsheetUi): string {
  const { row, column } = ui.session.selection.active;
  const cell = ui.session.sheet.cells.get(cellKey(row, column));
  return ui.editor?.draft ?? entryText(cell, ui.session.format);
}

/** Opens the editor on the active cell. `typed` replaces the content. */
export function startEdit(
  ui: SpreadsheetUi,
  typed?: string,
  inBar = false,
): void {
  if (ui.editor) return;
  const { row, column } = ui.session.selection.active;
  if (!ui.editable({ row, column })) {
    ui.say(ui.text('lockedCell'));
    return;
  }
  ui.editor = {
    row,
    column,
    draft: typed ?? activeText(ui),
    mode: typed === undefined ? 'edit' : 'enter',
    inBar,
  };
  ui.reveal({ row, column });
  ui.refresh();
  if (inBar) return;
  void ui.host.updateComplete.then(() => {
    const field = ui.host.renderRoot.querySelector<HTMLTextAreaElement>('.editor');
    field?.focus({ preventScroll: true });
    if (field instanceof HTMLTextAreaElement)
      field.setSelectionRange(field.value.length, field.value.length);
  });
}

export function cancelEdit(ui: SpreadsheetUi): void {
  ui.editor = undefined;
  ui.message = '';
  ui.refresh();
  ui.focusGrid();
}

function move(ui: SpreadsheetUi, to: Move): void {
  const { row, column } = ui.session.selection.active;
  const { rows, columns } = ui.layout;
  const next = {
    row: to === 'down' ? nextShown(rows, row, 1) : to === 'up' ? nextShown(rows, row, -1) : row,
    column:
      to === 'next'
        ? nextShown(columns, column, 1)
        : to === 'previous'
          ? nextShown(columns, column, -1)
          : column,
  };
  ui.session.select(next);
  ui.reveal(next);
}

/** The message that rejects an entry, if a validation rule does. */
function rejection(ui: SpreadsheetUi, value: unknown): string | undefined {
  const { row, column } = ui.editor!;
  const rule = ui.rules?.validationAt(ui.session.sheet.meta, row, column);
  if (!rule || ui.rules!.isValidValue(rule, value as string)) return undefined;
  return rule.message || ui.text('invalidValue');
}

/** Writes the draft into the cell. False when a rule rejects it. */
export function acceptEdit(ui: SpreadsheetUi, to: Move = 'stay'): boolean {
  const editor = ui.editor;
  if (!editor) return true;
  const { row, column, draft } = editor;
  const sheet = ui.session.sheet;
  const old = sheet.cells.get(cellKey(row, column));
  if (draft !== entryText(old, ui.session.format)) {
    const next = parseEntry(draft, ui.session.format, old?.s);
    const error = next.f === undefined ? rejection(ui, next.v ?? null) : undefined;
    if (error) {
      editor.error = error;
      ui.say(error);
      return false;
    }
    ui.editor = undefined;
    ui.session.commit(
      [setCell(sheet, row, column, withContent(old, next))],
      'edit',
    );
  }
  ui.editor = undefined;
  ui.message = '';
  move(ui, to);
  ui.refresh();
  ui.focusGrid();
  return true;
}

const arrows: Record<string, Move> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'previous',
  ArrowRight: 'next',
};

/** Keys while editing. Nothing reaches the grid. */
export function editorKey(ui: SpreadsheetUi, event: KeyboardEvent): void {
  event.stopPropagation();
  const editor = ui.editor;
  if (!editor || event.isComposing) return;
  const field = event.target as HTMLTextAreaElement;
  if (event.key === 'Escape') {
    event.preventDefault();
    return cancelEdit(ui);
  }
  if (event.key === 'Enter' && event.altKey) {
    event.preventDefault();
    field.setRangeText('\n', field.selectionStart, field.selectionEnd, 'end');
    editor.draft = field.value;
    return ui.refresh();
  }
  let to: Move | undefined;
  if (event.key === 'Enter') to = event.shiftKey ? 'up' : 'down';
  else if (event.key === 'Tab') to = event.shiftKey ? 'previous' : 'next';
  else if (editor.mode === 'enter' && !editor.inBar) to = arrows[event.key];
  if (event.key === 'F2') editor.mode = 'edit';
  if (to === undefined) return;
  event.preventDefault();
  if ((to === 'previous' || to === 'next') && ui.host.matches(':dir(rtl)') && event.key !== 'Tab')
    to = to === 'next' ? 'previous' : 'next';
  acceptEdit(ui, to);
}

export function editorInput(ui: SpreadsheetUi, event: Event): void {
  if (!ui.editor) return;
  ui.editor.draft = (event.target as HTMLInputElement).value;
  ui.editor.error = undefined;
  ui.refresh();
}

/** Leaving the editor accepts it, unless focus goes to the other editor. */
export function editorBlur(ui: SpreadsheetUi, event: FocusEvent): void {
  const next = event.relatedTarget as HTMLElement | null;
  if (next?.matches('.editor, .formula-input')) return;
  if (ui.editor && !acceptEdit(ui)) cancelEdit(ui);
}

function listEditor(ui: SpreadsheetUi, options: readonly string[]) {
  const editor = ui.editor!;
  const { row, column } = editor;
  const box = blockStyle(ui, { top: row, left: column, bottom: row, right: column });
  return html`<select
    class="editor"
    part="editor"
    aria-label=${ui.text('editCell')}
    style=${styleMap(box)}
    .value=${live(editor.draft)}
    @keydown=${(e: KeyboardEvent) => editorKey(ui, e)}
    @change=${(e: Event) => editorInput(ui, e)}
    @blur=${(e: FocusEvent) => editorBlur(ui, e)}
  >
    ${['', ...options].map(
      (option) => html`<option value=${option} ?selected=${option === editor.draft}>${option}</option>`,
    )}
  </select>`;
}

export function renderEditor(ui: SpreadsheetUi) {
  const editor = ui.editor;
  if (!editor) return nothing;
  const { row, column } = editor;
  const rule = ui.rules?.validationAt(ui.session.sheet.meta, row, column);
  if (rule?.type === 'list') return listEditor(ui, rule.options ?? []);
  const box = blockStyle(ui, { top: row, left: column, bottom: row, right: column });
  return html`<textarea
    class="editor"
    part="editor"
    rows="1"
    spellcheck="false"
    autocomplete="off"
    aria-label=${ui.text('editCell')}
    aria-invalid=${editor.error ? 'true' : 'false'}
    style=${styleMap({ ...box, width: undefined, 'min-width': box['width'] })}
    .value=${live(editor.draft)}
    @keydown=${(e: KeyboardEvent) => editorKey(ui, e)}
    @input=${(e: Event) => editorInput(ui, e)}
    @blur=${(e: FocusEvent) => editorBlur(ui, e)}
  ></textarea>`;
}
