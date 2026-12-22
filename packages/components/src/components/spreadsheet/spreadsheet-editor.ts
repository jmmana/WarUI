/** Editing one cell, in place or in the formula bar. */
import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { live } from 'lit/directives/live.js';
import { cellKey } from '@warlockcode/warui-core/spreadsheet/address';
import {
  setCell,
  withContent,
} from '@warlockcode/warui-core/spreadsheet/editing';
import {
  entryText,
  parseEntry,
} from '@warlockcode/warui-core/spreadsheet/input';
import { getBlockStyle } from './spreadsheet-geometry.js';
import { getNextShown } from './spreadsheet-layout.js';
import type { SpreadsheetUi } from './spreadsheet-ui.js';

export type Move = 'down' | 'up' | 'next' | 'previous' | 'stay';

/** What the editor or the formula bar shows for the active cell. */
export function getActiveText(ui: SpreadsheetUi): string {
  const { row, column } = ui.session.selection.active;
  const cell = ui.session.sheet.cells.get(cellKey(row, column));
  return ui.editor?.draft ?? entryText(cell, ui.session.format);
}

/** Opens the editor on the active cell. `typed` replaces the content. */
export function openEditor(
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
    draft: typed ?? getActiveText(ui),
    mode: typed === undefined ? 'edit' : 'enter',
    inBar,
  };
  ui.reveal({ row, column });
  ui.refresh();
  if (inBar) return;
  void ui.host.updateComplete.then(() => {
    const field =
      ui.host.renderRoot.querySelector<HTMLTextAreaElement>('.editor');
    field?.focus({ preventScroll: true });
    if (field instanceof HTMLTextAreaElement)
      field.setSelectionRange(field.value.length, field.value.length);
  });
}

/** Closes the cell editor without writing what was typed. */
export function closeEditor(ui: SpreadsheetUi): void {
  ui.editor = undefined;
  ui.message = '';
  ui.refresh();
  ui.focusGrid();
}

function applyMove(ui: SpreadsheetUi, to: Move): void {
  const { row, column } = ui.session.selection.active;
  const { rows, columns } = ui.layout;
  const next = {
    row:
      to === 'down'
        ? getNextShown(rows, row, 1)
        : to === 'up'
          ? getNextShown(rows, row, -1)
          : row,
    column:
      to === 'next'
        ? getNextShown(columns, column, 1)
        : to === 'previous'
          ? getNextShown(columns, column, -1)
          : column,
  };
  ui.session.select(next);
  ui.reveal(next);
}

/** The message that rejects an entry, if a validation rule does. */
function getRejection(ui: SpreadsheetUi, value: unknown): string | undefined {
  const { row, column } = ui.editor!;
  const rule = ui.rules?.validationAt(ui.session.sheet.meta, row, column);
  if (!rule || ui.rules!.isValidValue(rule, value as string)) return undefined;
  return rule.message || ui.text('invalidValue');
}

/** Writes the draft into the cell. False when a rule rejects it. */
export function applyEdit(ui: SpreadsheetUi, to: Move = 'stay'): boolean {
  const editor = ui.editor;
  if (!editor) return true;
  const { row, column, draft } = editor;
  const sheet = ui.session.sheet;
  const old = sheet.cells.get(cellKey(row, column));
  if (draft !== entryText(old, ui.session.format)) {
    const next = parseEntry(draft, ui.session.format, old?.s);
    const error =
      next.f === undefined ? getRejection(ui, next.v ?? null) : undefined;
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
  applyMove(ui, to);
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
export function handleEditorKey(ui: SpreadsheetUi, event: KeyboardEvent): void {
  event.stopPropagation();
  const editor = ui.editor;
  if (!editor || event.isComposing) return;
  const field = event.target as HTMLTextAreaElement;
  if (event.key === 'Escape') {
    event.preventDefault();
    return closeEditor(ui);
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
  if (
    (to === 'previous' || to === 'next') &&
    ui.host.matches(':dir(rtl)') &&
    event.key !== 'Tab'
  )
    to = to === 'next' ? 'previous' : 'next';
  applyEdit(ui, to);
}

/** Keeps the draft of the cell in step with what is typed. */
export function handleEditorInput(ui: SpreadsheetUi, event: Event): void {
  if (!ui.editor) return;
  ui.editor.draft = (event.target as HTMLInputElement).value;
  ui.editor.error = undefined;
  ui.refresh();
}

/** Leaving the editor accepts it, unless focus goes to the other editor. */
export function handleEditorBlur(ui: SpreadsheetUi, event: FocusEvent): void {
  const next = event.relatedTarget as HTMLElement | null;
  if (next?.matches('.editor, .formula-input')) return;
  if (ui.editor && !applyEdit(ui)) closeEditor(ui);
}

function renderListEditor(ui: SpreadsheetUi, options: readonly string[]) {
  const editor = ui.editor!;
  const { row, column } = editor;
  const box = getBlockStyle(ui, {
    top: row,
    left: column,
    bottom: row,
    right: column,
  });
  return html`<select
    class="editor"
    part="editor"
    aria-label=${ui.text('editCell')}
    style=${styleMap(box)}
    .value=${live(editor.draft)}
    @keydown=${(e: KeyboardEvent) => handleEditorKey(ui, e)}
    @change=${(e: Event) => handleEditorInput(ui, e)}
    @blur=${(e: FocusEvent) => handleEditorBlur(ui, e)}
  >
    ${['', ...options].map(
      (option) =>
        html`<option value=${option} ?selected=${option === editor.draft}>
          ${option}
        </option>`,
    )}
  </select>`;
}

/** Renders the editor over the cell being edited. */
export function renderEditor(ui: SpreadsheetUi) {
  const editor = ui.editor;
  if (!editor) return nothing;
  const { row, column } = editor;
  const rule = ui.rules?.validationAt(ui.session.sheet.meta, row, column);
  if (rule?.type === 'list') return renderListEditor(ui, rule.options ?? []);
  const box = getBlockStyle(ui, {
    top: row,
    left: column,
    bottom: row,
    right: column,
  });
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
    @keydown=${(e: KeyboardEvent) => handleEditorKey(ui, e)}
    @input=${(e: Event) => handleEditorInput(ui, e)}
    @blur=${(e: FocusEvent) => handleEditorBlur(ui, e)}
  ></textarea>`;
}
