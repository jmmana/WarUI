/** The name box, the formula bar, the sheet tabs and the status bar. */
import { html, nothing } from 'lit';
import { live } from 'lit/directives/live.js';
import { repeat } from 'lit/directives/repeat.js';
import {
  formatAddress,
  formatRect,
  parseRect,
} from '@warlockcode/warui-core/spreadsheet/address';
import { plainNumber } from '@warlockcode/warui-core/spreadsheet/format';
import type { SheetState } from '@warlockcode/warui-core/spreadsheet/model';
import { runSheetCommand } from './spreadsheet-commands.js';
import {
  activeText,
  editorBlur,
  editorInput,
  editorKey,
  startEdit,
} from './spreadsheet-editor.js';
import type { SpreadsheetUi } from './spreadsheet-ui.js';

function goTo(ui: SpreadsheetUi, event: KeyboardEvent): void {
  if (event.key !== 'Enter') return;
  const field = event.target as HTMLInputElement;
  const rect = parseRect(field.value);
  if (!rect) return ui.say(ui.text('invalidAddress'));
  ui.session.selectRect(rect);
  ui.reveal(ui.session.selection.active);
  ui.focusGrid();
}

export function renderFormulaBar(ui: SpreadsheetUi) {
  const { row, column } = ui.session.selection.active;
  const range = ui.session.range;
  const single = range.top === range.bottom && range.left === range.right;
  return html`<div class="bar" part="formula-bar">
    <input
      class="name-box"
      type="text"
      aria-label=${ui.text('nameBox')}
      spellcheck="false"
      .value=${live(single ? formatAddress(row, column) : formatRect(range))}
      @keydown=${(e: KeyboardEvent) => goTo(ui, e)}
    />
    <span class="fx" aria-hidden="true">fx</span>
    <input
      class="formula-input"
      type="text"
      spellcheck="false"
      autocomplete="off"
      aria-label=${ui.text('formulaBar')}
      ?readonly=${!ui.editable()}
      .value=${live(activeText(ui))}
      @focus=${() => {
        if (!ui.editable()) return;
        startEdit(ui, undefined, true);
        if (ui.editor) ui.editor.inBar = true;
      }}
      @keydown=${(e: KeyboardEvent) => editorKey(ui, e)}
      @input=${(e: Event) => editorInput(ui, e)}
      @blur=${(e: FocusEvent) => editorBlur(ui, e)}
    />
  </div>`;
}

function renameKey(ui: SpreadsheetUi, event: KeyboardEvent): void {
  const field = event.target as HTMLInputElement;
  event.stopPropagation();
  if (event.key === 'Escape') field.value = '';
  if (event.key === 'Enter' || event.key === 'Escape') field.blur();
}

function renameDone(ui: SpreadsheetUi, sheet: SheetState, event: Event): void {
  const name = (event.target as HTMLInputElement).value.trim();
  ui.renaming = undefined;
  if (name) runSheetCommand(ui, 'rename', sheet, name);
  ui.refresh();
}

function tabKey(ui: SpreadsheetUi, sheet: SheetState, event: KeyboardEvent): void {
  const { book } = ui.session;
  const at = book.sheets.indexOf(sheet);
  const forward = ui.host.matches(':dir(rtl)') ? 'ArrowLeft' : 'ArrowRight';
  const back = forward === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
  const step = event.key === forward ? 1 : event.key === back ? -1 : 0;
  if (step && (event.ctrlKey || event.altKey)) runSheetCommand(ui, 'move', sheet, at + step);
  else if (step) ui.session.showSheet((at + step + book.sheets.length) % book.sheets.length);
  else if (event.key === 'Home') ui.session.showSheet(0);
  else if (event.key === 'End') ui.session.showSheet(book.sheets.length - 1);
  else if (event.key === 'F2') ui.renaming = sheet.id;
  else if (event.key === 'Delete') runSheetCommand(ui, 'remove', sheet);
  else return;
  event.preventDefault();
  ui.refresh();
  void ui.host.updateComplete.then(() => {
    const next = ui.renaming === undefined ? '[role=tab][aria-selected=true]' : '.rename';
    ui.host.renderRoot.querySelector<HTMLElement>(next)?.focus();
  });
}

function tab(ui: SpreadsheetUi, sheet: SheetState, index: number) {
  if (ui.renaming === sheet.id)
    return html`<input
      class="rename"
      aria-label=${ui.text('sheetName')}
      .value=${sheet.name}
      @keydown=${(e: KeyboardEvent) => renameKey(ui, e)}
      @blur=${(e: Event) => renameDone(ui, sheet, e)}
    />`;
  const current = index === ui.session.sheetIndex;
  return html`<button
    type="button"
    role="tab"
    part="tab"
    draggable=${ui.host.readonly ? 'false' : 'true'}
    aria-selected=${String(current)}
    tabindex=${current ? '0' : '-1'}
    @click=${() => ui.session.showSheet(index)}
    @dblclick=${() => {
      if (ui.host.readonly) return;
      ui.renaming = sheet.id;
      ui.refresh();
      void ui.host.updateComplete.then(() => ui.host.renderRoot.querySelector<HTMLInputElement>('.rename')?.select());
    }}
    @keydown=${(e: KeyboardEvent) => tabKey(ui, sheet, e)}
    @dragstart=${(e: DragEvent) => e.dataTransfer?.setData('text/x-war-sheet', String(index))}
    @dragover=${(e: DragEvent) => e.preventDefault()}
    @drop=${(e: DragEvent) => {
      e.preventDefault();
      const from = e.dataTransfer?.getData('text/x-war-sheet');
      if (from) runSheetCommand(ui, 'move', ui.session.book.sheets[Number(from)]!, index);
    }}
  >${sheet.name}</button>`;
}

export function renderTabs(ui: SpreadsheetUi) {
  const { book, sheet } = ui.session;
  return html`<div class="tabs" part="tabs">
    <div class="tablist" role="tablist" aria-label=${ui.text('sheets')}>
      ${repeat(book.sheets, (s) => s.id, (s, i) => tab(ui, s, i))}
    </div>
    ${ui.host.readonly
      ? nothing
      : html`<button type="button" part="button" aria-label=${ui.text('addSheet')} title=${ui.text('addSheet')} @click=${() => runSheetCommand(ui, 'add')}>+</button>
          <button type="button" part="button" aria-label=${ui.text('deleteSheet')} title=${ui.text('deleteSheet')} ?disabled=${book.sheets.length < 2} @click=${() => runSheetCommand(ui, 'remove', sheet)}>×</button>`}
  </div>`;
}

export function renderStatus(ui: SpreadsheetUi) {
  const { count, numbers, sum } = ui.session.statistics();
  const { locale } = ui.session.format;
  const t = (key: string) => ui.text(key);
  return html`<div class="status" part="status">
    <span class="message" role="status">${ui.message}</span>
    ${count > 1
      ? html`<span>${t('count')}: ${count}</span>
          ${numbers
            ? html`<span>${t('sum')}: ${plainNumber(sum, locale)}</span>
                <span>${t('average')}: ${plainNumber(sum / numbers, locale)}</span>`
            : nothing}`
      : nothing}
  </div>`;
}
