/** The toolbar: one tab stop, arrows move between its controls. */
import { html, nothing } from 'lit';
import { cellKey } from '@warlockcode/warui-core/spreadsheet/address';
import type { WarCellStyle } from '@warlockcode/warui-core/spreadsheet/model';
import { applyStyle, merge, toggleStyle } from './spreadsheet-actions.js';
import { runRowCommand, type RowCommand } from './spreadsheet-commands.js';
import { download, importFile } from './spreadsheet-files.js';
import type { SpreadsheetUi } from './spreadsheet-ui.js';

type Tool = 'find' | 'format' | 'rules' | 'filter';

const numberFormats = ['general', 'number', 'currency', 'percent', 'date', 'text'] as const;

function button(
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
  >${glyph}</button>`;
}

function history(ui: SpreadsheetUi) {
  const { session, host } = ui;
  return html`${button(ui, 'undo', '↶', () => session.undo(), { disabled: host.readonly || !session.canUndo })}
  ${button(ui, 'redo', '↷', () => session.redo(), { disabled: host.readonly || !session.canRedo })}`;
}

function colour(ui: SpreadsheetUi, key: 'color' | 'background', label: string, glyph: string) {
  return html`<label class="colour" title=${ui.text(label)}>
    <span aria-hidden="true">${glyph}</span>
    <input
      type="color"
      tabindex="-1"
      aria-label=${ui.text(label)}
      value=${key === 'color' ? '#c00000' : '#fff2a8'}
      @change=${(e: Event) => applyStyle(ui, { [key]: (e.target as HTMLInputElement).value })}
    />
  </label>`;
}

function select(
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

function looks(ui: SpreadsheetUi, s: WarCellStyle) {
  const t = (key: string) => ui.text(key);
  return html`${button(ui, 'bold', 'B', () => toggleStyle(ui, 'bold'), { pressed: !!s.bold })}
    ${button(ui, 'italic', 'I', () => toggleStyle(ui, 'italic'), { pressed: !!s.italic })}
    ${colour(ui, 'color', 'textColor', 'A')}
    ${colour(ui, 'background', 'fillColor', '▨')}
    ${select(
      ui,
      'align',
      [['', t('alignAuto')], ['left', t('alignLeft')], ['center', t('alignCenter')], ['right', t('alignRight')]],
      s.align ?? '',
      (v) => applyStyle(ui, { align: (v || undefined) as WarCellStyle['align'] }),
    )}
    ${button(ui, 'borders', '⊞', () => applyStyle(ui, { border: s.border ? undefined : 'trbl' }), { pressed: !!s.border })}
    ${button(ui, 'wrap', '↵', () => toggleStyle(ui, 'wrap'), { pressed: !!s.wrap })}
    ${button(ui, 'merge', '⇔', () => merge(ui))}`;
}

function formats(ui: SpreadsheetUi, s: WarCellStyle) {
  const digits = s.decimals ?? (s.format === 'percent' ? 0 : 2);
  return html`${select(
      ui,
      'numberFormat',
      numberFormats.map((f) => [f, ui.text(`format_${f}`)] as const),
      s.format ?? 'general',
      (v) => applyStyle(ui, { format: v === 'general' ? undefined : (v as WarCellStyle['format']), decimals: undefined }),
    )}
    ${button(ui, 'moreDecimals', '.00', () => applyStyle(ui, { decimals: Math.min(digits + 1, 10) }))}
    ${button(ui, 'fewerDecimals', '.0', () => applyStyle(ui, { decimals: Math.max(digits - 1, 0) }))}`;
}

function actions(ui: SpreadsheetUi) {
  const { host } = ui;
  const tool = (key: Tool, glyph: string) => button(ui, key, glyph, () => ui.openTool(key));
  const structural = (key: RowCommand, glyph: string) =>
    button(ui, key, glyph, () => runRowCommand(ui, key), { disabled: host.readonly });
  return html`${tool('format', '#…')}
    ${structural('sortAscending', 'A↓')} ${structural('sortDescending', 'Z↓')}
    ${tool('filter', '▽')} ${tool('rules', '◧')} ${tool('find', '⌕')}
    ${structural('insertRow', '+―')} ${structural('insertColumn', '+|')}
    ${structural('deleteRows', '−―')} ${structural('deleteColumns', '−|')}
    ${structural('hideRows', '⊟')} ${structural('hideColumns', '⊡')}
    ${structural('showAll', '⊕')} ${structural('freeze', '❄')}`;
}

function files(ui: SpreadsheetUi) {
  const { host } = ui;
  return html`${button(ui, 'importFile', '⇪', () => host.renderRoot.querySelector<HTMLInputElement>('.file')?.click(), { disabled: host.readonly })}
    ${button(ui, 'exportCsv', 'CSV', () => void download(ui, 'csv'))}
    ${button(ui, 'exportXlsx', 'XLSX', () => void download(ui, 'xlsx'))}
    <input
      class="file"
      type="file"
      accept=".csv,.tsv,.txt,.xlsx"
      hidden
      @change=${(e: Event) => {
        const input = e.target as HTMLInputElement;
        const file = input.files?.[0];
        if (file) void importFile(ui, file);
        input.value = '';
      }}
    />`;
}

/** Arrow keys move between the controls of the toolbar. */
function toolbarKey(ui: SpreadsheetUi, event: KeyboardEvent): void {
  const forward = ui.host.matches(':dir(rtl)') ? 'ArrowLeft' : 'ArrowRight';
  const back = forward === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
  const bar = event.currentTarget as HTMLElement;
  const items = [...bar.querySelectorAll<HTMLElement>('button, select, input[type=color]')].filter(
    (item) => !item.matches(':disabled'),
  );
  const at = items.indexOf(event.target as HTMLElement);
  const next = { [forward]: at + 1, [back]: at - 1, Home: 0, End: items.length - 1 }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  const item = items[(next + items.length) % items.length]!;
  for (const other of items) other.tabIndex = -1;
  item.tabIndex = 0;
  item.focus();
}

export function renderToolbar(ui: SpreadsheetUi) {
  const { row, column } = ui.session.selection.active;
  const style = ui.session.sheet.cells.get(cellKey(row, column))?.s ?? {};
  return html`<div
    class="toolbar"
    part="toolbar"
    role="toolbar"
    aria-label=${ui.text('toolbar')}
    @keydown=${(e: KeyboardEvent) => toolbarKey(ui, e)}
    @focusin=${(e: FocusEvent) => ((e.target as HTMLElement).tabIndex = 0)}
  >
    <span class="group">${history(ui)}</span>
    ${ui.host.readonly ? nothing : html`<span class="group">${looks(ui, style)}</span><span class="group">${formats(ui, style)}</span>`}
    <span class="group">${actions(ui)}</span>
    <span class="group">${files(ui)}</span>
  </div>`;
}
