/** The toolbar: one tab stop, arrows move between its controls. */
import { html, nothing } from 'lit';
import { cellKey } from '@warlockcode/warui-core/spreadsheet/address';
import type { WarCellStyle } from '@warlockcode/warui-core/spreadsheet/model';
import {
  applyStyle,
  toggleMergedCells,
  toggleStyle,
} from './spreadsheet-actions.js';
import { handleRowCommand, type RowCommand } from './spreadsheet-commands.js';
import { handleDownload, loadFile } from './spreadsheet-files.js';
import {
  DEFAULT_FILL_COLOR,
  DEFAULT_TEXT_COLOR,
} from '@warlockcode/warui-core/spreadsheet/colors';
import type { SpreadsheetUi } from './spreadsheet-ui.js';

type Tool = 'find' | 'format' | 'rules' | 'filter';

const numberFormats = [
  'general',
  'number',
  'currency',
  'percent',
  'date',
  'text',
] as const;

function renderButton(
  ui: SpreadsheetUi,
  key: string,
  glyph: string,
  run: () => unknown,
  options: { pressed?: boolean; disabled?: boolean } = {},
) {
  const label = ui.text(key);
  return html`<button
    type="button"
    tabindex="-1"
    part="button"
    data-command=${key}
    title=${label}
    aria-label=${label}
    aria-pressed=${options.pressed === undefined ? nothing : String(options.pressed)}
    ?disabled=${options.disabled}
    @click=${run}
  >
    ${glyph}
  </button>`;
}

function renderHistoryButtons(ui: SpreadsheetUi) {
  const { session, host } = ui;
  return html`${renderButton(ui, 'undo', '↶', () => session.undo(), { disabled: host.readonly || !session.canUndo })}
  ${renderButton(ui, 'redo', '↷', () => session.redo(), { disabled: host.readonly || !session.canRedo })}`;
}

function renderColourPicker(
  ui: SpreadsheetUi,
  key: 'color' | 'background',
  label: string,
  glyph: string,
) {
  return html`<label class="colour" title=${ui.text(label)}>
    <span aria-hidden="true">${glyph}</span>
    <input
      type="color"
      tabindex="-1"
      aria-label=${ui.text(label)}
      value=${key === 'color' ? DEFAULT_TEXT_COLOR : DEFAULT_FILL_COLOR}
      @change=${(e: Event) => applyStyle(ui, { [key]: (e.target as HTMLInputElement).value })}
    />
  </label>`;
}

function renderSelect(
  ui: SpreadsheetUi,
  label: string,
  options: readonly (readonly [string, string])[],
  value: string,
  change: (value: string) => void,
) {
  return html`<select
    tabindex="-1"
    aria-label=${ui.text(label)}
    title=${ui.text(label)}
    @change=${(e: Event) => change((e.target as HTMLSelectElement).value)}
  >
    ${options.map(([v, text]) => html`<option value=${v} ?selected=${v === value}>${text}</option>`)}
  </select>`;
}

function renderStyleControls(ui: SpreadsheetUi, s: WarCellStyle) {
  const t = (key: string) => ui.text(key);
  return html`${renderButton(ui, 'bold', 'B', () => toggleStyle(ui, 'bold'), { pressed: !!s.bold })}
  ${renderButton(ui, 'italic', 'I', () => toggleStyle(ui, 'italic'), { pressed: !!s.italic })}
  ${renderColourPicker(ui, 'color', 'textColor', 'A')}
  ${renderColourPicker(ui, 'background', 'fillColor', '▨')}
  ${renderSelect(
    ui,
    'align',
    [
      ['', t('alignAuto')],
      ['left', t('alignLeft')],
      ['center', t('alignCenter')],
      ['right', t('alignRight')],
    ],
    s.align ?? '',
    (v) => applyStyle(ui, { align: (v || undefined) as WarCellStyle['align'] }),
  )}
  ${renderButton(ui, 'borders', '⊞', () => applyStyle(ui, { border: s.border ? undefined : 'trbl' }), { pressed: !!s.border })}
  ${renderButton(ui, 'wrap', '↵', () => toggleStyle(ui, 'wrap'), { pressed: !!s.wrap })}
  ${renderButton(ui, 'merge', '⇔', () => toggleMergedCells(ui))}`;
}

function renderFormatControls(ui: SpreadsheetUi, s: WarCellStyle) {
  const digits = s.decimals ?? (s.format === 'percent' ? 0 : 2);
  return html`${renderSelect(
    ui,
    'numberFormat',
    numberFormats.map((f) => [f, ui.text(`format_${f}`)] as const),
    s.format ?? 'general',
    (v) =>
      applyStyle(ui, {
        format: v === 'general' ? undefined : (v as WarCellStyle['format']),
        decimals: undefined,
      }),
  )}
  ${renderButton(ui, 'moreDecimals', '.00', () => applyStyle(ui, { decimals: Math.min(digits + 1, 10) }))}
  ${renderButton(ui, 'fewerDecimals', '.0', () => applyStyle(ui, { decimals: Math.max(digits - 1, 0) }))}`;
}

function renderActionButtons(ui: SpreadsheetUi) {
  const { host } = ui;
  const tool = (key: Tool, glyph: string) =>
    renderButton(ui, key, glyph, () => ui.openTool(key));
  const structural = (key: RowCommand, glyph: string) =>
    renderButton(ui, key, glyph, () => handleRowCommand(ui, key), {
      disabled: host.readonly,
    });
  return html`${tool('format', '#…')} ${structural('sortAscending', 'A↓')}
  ${structural('sortDescending', 'Z↓')} ${tool('filter', '▽')}
  ${tool('rules', '◧')} ${tool('find', '⌕')} ${structural('insertRow', '+―')}
  ${structural('insertColumn', '+|')} ${structural('deleteRows', '−―')}
  ${structural('deleteColumns', '−|')} ${structural('hideRows', '⊟')}
  ${structural('hideColumns', '⊡')} ${structural('showAll', '⊕')}
  ${structural('freeze', '❄')}`;
}

function renderFileButtons(ui: SpreadsheetUi) {
  const { host } = ui;
  return html`${renderButton(ui, 'importFile', '⇪', () => host.renderRoot.querySelector<HTMLInputElement>('.file')?.click(), { disabled: host.readonly })}
    ${renderButton(ui, 'exportCsv', 'CSV', () => void handleDownload(ui, 'csv'))}
    ${renderButton(ui, 'exportXlsx', 'XLSX', () => void handleDownload(ui, 'xlsx'))}
    <input
      class="file"
      type="file"
      accept=".csv,.tsv,.txt,.xlsx"
      hidden
      @change=${(e: Event) => {
        const input = e.target as HTMLInputElement;
        const file = input.files?.[0];
        if (file) void loadFile(ui, file);
        input.value = '';
      }}
    />`;
}

/** Arrow keys move between the controls of the toolbar. */
function handleToolbarKey(ui: SpreadsheetUi, event: KeyboardEvent): void {
  const forward = ui.host.matches(':dir(rtl)') ? 'ArrowLeft' : 'ArrowRight';
  const back = forward === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
  const bar = event.currentTarget as HTMLElement;
  const items = [
    ...bar.querySelectorAll<HTMLElement>('button, select, input[type=color]'),
  ].filter((item) => !item.matches(':disabled'));
  const at = items.indexOf(event.target as HTMLElement);
  const next = {
    [forward]: at + 1,
    [back]: at - 1,
    Home: 0,
    End: items.length - 1,
  }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  const item = items[(next + items.length) % items.length]!;
  for (const other of items) other.tabIndex = -1;
  item.tabIndex = 0;
  item.focus();
}

/** Renders the toolbar of history, format, structure and file controls. */
export function renderToolbar(ui: SpreadsheetUi) {
  const { row, column } = ui.session.selection.active;
  const style = ui.session.sheet.cells.get(cellKey(row, column))?.s ?? {};
  return html`<div
    class="toolbar"
    part="toolbar"
    role="toolbar"
    aria-label=${ui.text('toolbar')}
    @keydown=${(e: KeyboardEvent) => handleToolbarKey(ui, e)}
    @focusin=${(e: FocusEvent) => ((e.target as HTMLElement).tabIndex = 0)}
  >
    <span class="group">${renderHistoryButtons(ui)}</span>
    ${ui.host.readonly ? nothing : html`<span class="group">${renderStyleControls(ui, style)}</span><span class="group">${renderFormatControls(ui, style)}</span>`}
    <span class="group">${renderActionButtons(ui)}</span>
    <span class="group">${renderFileButtons(ui)}</span>
  </div>`;
}
