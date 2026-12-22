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
import {
  renderToolbarIcon,
  type SpreadsheetIcon,
} from './spreadsheet-icons.js';
import type { SpreadsheetUi } from './spreadsheet-ui.js';

const numberFormats = [
  'general',
  'number',
  'currency',
  'percent',
  'date',
  'text',
] as const;

interface ButtonOptions {
  readonly pressed?: boolean;
  readonly disabled?: boolean;
  /** Text beside the icon. */
  readonly caption?: string;
  /** Moves under "More" when the toolbar is narrow. */
  readonly extra?: boolean;
}

function renderButton(
  ui: SpreadsheetUi,
  key: SpreadsheetIcon,
  run: () => unknown,
  options: ButtonOptions = {},
) {
  const label = ui.text(key);
  const { pressed, disabled, caption, extra } = options;
  // The find button is always there: the toolbar's first tab stop.
  return html`<button
    type="button"
    tabindex=${key === 'find' ? '0' : '-1'}
    class=${extra ? 'extra' : ''}
    part="button"
    data-command=${key}
    title=${label}
    aria-label=${label}
    aria-pressed=${pressed === undefined ? nothing : String(pressed)}
    ?disabled=${disabled}
    @click=${run}
  >
    ${renderToolbarIcon(key)}${caption ?? ''}
  </button>`;
}

function renderHistoryButtons(ui: SpreadsheetUi) {
  const { session, host } = ui;
  return html`${renderButton(ui, 'undo', () => session.undo(), { disabled: host.readonly || !session.canUndo })}
  ${renderButton(ui, 'redo', () => session.redo(), { disabled: host.readonly || !session.canRedo })}`;
}

function renderColourPicker(
  ui: SpreadsheetUi,
  key: 'color' | 'background',
  label: 'textColor' | 'fillColor',
) {
  return html`<label
    class="colour ${key === 'color' ? 'extra' : ''}"
    title=${ui.text(label)}
  >
    ${renderToolbarIcon(label)}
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
  extra = false,
) {
  return html`<select
    class=${extra ? 'extra' : ''}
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
  const toggle = (key: 'bold' | 'italic' | 'wrap', extra = false) =>
    renderButton(ui, key, () => toggleStyle(ui, key), {
      pressed: !!s[key],
      extra,
    });
  return html`${toggle('bold')} ${toggle('italic')}
  ${renderColourPicker(ui, 'color', 'textColor')}
  ${renderColourPicker(ui, 'background', 'fillColor')}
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
    true,
  )}
  ${renderButton(ui, 'borders', () => applyStyle(ui, { border: s.border ? undefined : 'trbl' }), { pressed: !!s.border, extra: true })}
  ${toggle('wrap', true)}
  ${renderButton(ui, 'merge', () => toggleMergedCells(ui), { extra: true })}`;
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
  ${renderButton(ui, 'moreDecimals', () => applyStyle(ui, { decimals: Math.min(digits + 1, 10) }), { extra: true })}
  ${renderButton(ui, 'fewerDecimals', () => applyStyle(ui, { decimals: Math.max(digits - 1, 0) }), { extra: true })}
  ${renderButton(ui, 'format', () => ui.openTool('format'), { extra: true })}`;
}

const separator = html`<span
  class="separator"
  role="separator"
  aria-orientation="vertical"
></span>`;

/** A named set of controls; `extra` groups move under "More" as a whole. */
const renderGroup = (content: unknown, extra = false) =>
  html`<span class="group ${extra ? 'extra' : ''}"
    >${separator}${content}</span
  >`;

function renderDataButtons(ui: SpreadsheetUi) {
  const { host } = ui;
  const tool = (key: 'find' | 'rules' | 'filter', extra = false) =>
    renderButton(ui, key, () => ui.openTool(key), { extra });
  const sort = (key: 'sortAscending' | 'sortDescending') =>
    renderButton(ui, key, () => handleRowCommand(ui, key), {
      disabled: host.readonly,
      extra: true,
    });
  return html`${sort('sortAscending')} ${sort('sortDescending')}
  ${tool('filter')} ${tool('rules', true)} ${tool('find')}`;
}

function renderStructureButtons(
  ui: SpreadsheetUi,
  keys: readonly (RowCommand & SpreadsheetIcon)[],
) {
  return keys.map((key) =>
    renderButton(ui, key, () => handleRowCommand(ui, key), {
      disabled: ui.host.readonly,
    }),
  );
}

function renderFileButtons(ui: SpreadsheetUi) {
  const { host } = ui;
  return html`${renderButton(ui, 'importFile', () => host.renderRoot.querySelector<HTMLInputElement>('.file')?.click(), { disabled: host.readonly })}
    ${renderButton(ui, 'exportCsv', () => void handleDownload(ui, 'csv'), { caption: 'CSV' })}
    ${renderButton(ui, 'exportXlsx', () => void handleDownload(ui, 'xlsx'), { caption: 'XLSX' })}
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

function renderMoreButton(ui: SpreadsheetUi) {
  const label = ui.text('more');
  return html`<button
    type="button"
    class="more"
    tabindex="-1"
    part="button"
    data-command="more"
    title=${label}
    aria-label=${label}
    aria-expanded="false"
    @click=${(e: Event) => toggleMore(e.currentTarget as HTMLElement)}
  >
    ${renderToolbarIcon('more')}
  </button>`;
}

/** Shows or hides the controls a narrow toolbar keeps under "More". */
function toggleMore(button: HTMLElement, open?: boolean): void {
  const expanded = button.parentElement!.classList.toggle('expanded', open);
  button.setAttribute('aria-expanded', String(expanded));
}

/** Arrow keys move between the controls of the toolbar. */
function handleToolbarKey(ui: SpreadsheetUi, event: KeyboardEvent): void {
  const forward = ui.host.matches(':dir(rtl)') ? 'ArrowLeft' : 'ArrowRight';
  const back = forward === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
  const bar = event.currentTarget as HTMLElement;
  const items = [
    ...bar.querySelectorAll<HTMLElement>('button, select, input[type=color]'),
  ].filter(
    (item) => !item.matches(':disabled') && (item.checkVisibility?.() ?? true),
  );
  if (event.key === 'Escape' && bar.classList.contains('expanded')) {
    const more = bar.querySelector<HTMLElement>('.more')!;
    toggleMore(more, false);
    return more.focus();
  }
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

/** Keeps one tab stop: the control that has the focus. */
function handleToolbarFocus(event: FocusEvent): void {
  const bar = event.currentTarget as HTMLElement;
  for (const item of bar.querySelectorAll<HTMLElement>('[tabindex="0"]'))
    item.tabIndex = -1;
  (event.target as HTMLElement).tabIndex = 0;
}

/** Renders the toolbar of history, format, structure and file controls. */
export function renderToolbar(ui: SpreadsheetUi) {
  const { row, column } = ui.session.selection.active;
  const style = ui.session.sheet.cells.get(cellKey(row, column))?.s ?? {};
  const editable = !ui.host.readonly;
  return html`<div
    class="toolbar"
    part="toolbar"
    role="toolbar"
    aria-label=${ui.text('toolbar')}
    @keydown=${(e: KeyboardEvent) => handleToolbarKey(ui, e)}
    @focusin=${handleToolbarFocus}
  >
    <span class="group">${renderHistoryButtons(ui)}</span>
    ${editable ? renderGroup(renderStyleControls(ui, style)) : nothing}
    ${editable ? renderGroup(renderFormatControls(ui, style)) : nothing}
    ${renderGroup(renderDataButtons(ui))}
    ${renderGroup(renderStructureButtons(ui, ['insertRow', 'insertColumn', 'deleteRows', 'deleteColumns']), true)}
    ${renderGroup(renderStructureButtons(ui, ['hideRows', 'hideColumns', 'showAll', 'freeze']), true)}
    ${renderGroup(renderFileButtons(ui), true)} ${renderMoreButton(ui)}
  </div>`;
}
