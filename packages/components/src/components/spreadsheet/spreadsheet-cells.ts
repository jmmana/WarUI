/** The template of the grid: headers, the visible cells, selection and editor. */
import { html, nothing, type TemplateResult } from 'lit';
import { styleMap, type StyleInfo } from 'lit/directives/style-map.js';
import { repeat } from 'lit/directives/repeat.js';
import { isSheetError } from '@warlockcode/warui-core/grid/sheet-errors';
import {
  cellKey,
  formatAddress,
  indexToColumnLetters,
  parseRect,
  rectContains,
  rectsTouch,
  type CellRect,
} from '@warlockcode/warui-core/spreadsheet/address';
import type { WarCellStyle } from '@warlockcode/warui-core/spreadsheet/model';
import {
  columnHeaderHeight,
  rowHeaderWidth,
  type Axis,
} from './spreadsheet-layout.js';
import type { SpreadsheetUi } from './spreadsheet-ui.js';

export const px = (n: number): string => `${Math.round(n * 100) / 100}px`;

export const cellId = (row: number, column: number): string =>
  `c-${row}-${column}`;

interface Frame {
  readonly ui: SpreadsheetUi;
  readonly rows: readonly number[];
  readonly columns: readonly number[];
  readonly range: CellRect;
  readonly merges: readonly CellRect[];
  readonly found: ReadonlySet<number>;
}

/** Position of an index inside the stage, after the headers. */
export const position = (
  axis: Axis,
  index: number,
  scroll: number,
  header: number,
): number =>
  header + axis.offset(index) - (index < axis.frozen ? 0 : scroll);

const columnX = (ui: SpreadsheetUi, column: number) =>
  position(ui.layout.columns, column, ui.scrollLeft, rowHeaderWidth);
const rowY = (ui: SpreadsheetUi, row: number) =>
  position(ui.layout.rows, row, ui.scrollTop, columnHeaderHeight);

/** The box of a block inside the stage. */
export function blockStyle(ui: SpreadsheetUi, rect: CellRect): StyleInfo {
  const { rows, columns } = ui.layout;
  const bottom = Math.min(rect.bottom, rows.count - 1);
  const right = Math.min(rect.right, columns.count - 1);
  return {
    'inset-inline-start': px(columnX(ui, rect.left)),
    top: px(rowY(ui, rect.top)),
    width: px(columnX(ui, right) + columns.size(right) - columnX(ui, rect.left)),
    height: px(rowY(ui, bottom) + rows.size(bottom) - rowY(ui, rect.top)),
  };
}

/** Black or white, whichever reads on a `#rrggbb` fill. */
function readableOn(fill: string): string | undefined {
  const m = /^#([0-9a-f]{6})$/i.exec(fill);
  if (!m) return undefined;
  const n = Number.parseInt(m[1]!, 16);
  const light = 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
  return light > 140 ? '#111111' : '#ffffff';
}

function cellStyle(s: WarCellStyle): StyleInfo {
  const line = '1px solid var(--war-spreadsheet-border-color-strong)';
  const sides = s.border ?? '';
  return {
    ...(s.bold && { 'font-weight': '700' }),
    ...(s.italic && { 'font-style': 'italic' }),
    ...(s.color && { color: s.color }),
    ...(s.background && {
      'background-color': s.background,
      // A light or dark fill keeps readable text in both themes.
      ...(!s.color && { color: readableOn(s.background) }),
    }),
    ...(s.align && {
      'justify-content': { left: 'flex-start', center: 'center', right: 'flex-end' }[s.align],
      'text-align': s.align,
    }),
    ...(s.wrap && { 'white-space': 'pre-wrap', 'overflow-wrap': 'anywhere' }),
    ...(sides.includes('t') && { 'border-block-start': line }),
    ...(sides.includes('b') && { 'border-block-end': line }),
    ...(sides.includes('l') && { 'border-left': line }),
    ...(sides.includes('r') && { 'border-right': line }),
  };
}

function cell(frame: Frame, row: number, column: number, span?: CellRect) {
  const { ui, range } = frame;
  const { session } = ui;
  const { rows, columns } = ui.layout;
  const key = cellKey(row, column);
  const data = session.sheet.cells.get(key);
  const value = session.value(row, column);
  const text = session.text(row, column);
  const extra = ui.rules?.conditionalStyle(session.sheet.meta, row, column, value);
  const style = { ...data?.s, ...extra };
  const active = session.selection.active;
  const isActive = active.row === row && active.column === column;
  const selected = rectContains(range, row, column);
  const box = blockStyle(
    ui,
    span ?? { top: row, left: column, bottom: row, right: column },
  );
  const classes = [
    'cell',
    typeof value === 'number' ? 'number' : typeof value === 'boolean' ? 'boolean' : '',
    isSheetError(value) ? 'error' : '',
    selected ? 'selected' : '',
    isActive ? 'active' : '',
    frame.found.has(key) ? 'found' : '',
    column < columns.frozen ? 'frozen-column' : '',
    row < rows.frozen ? 'frozen-row' : '',
    column === columns.frozen - 1 ? 'last-frozen-column' : '',
    row === rows.frozen - 1 ? 'last-frozen-row' : '',
  ];
  return html`<div
    id=${cellId(row, column)}
    class=${classes.filter(Boolean).join(' ')}
    part=${isActive ? 'cell active-cell' : 'cell'}
    role="gridcell"
    aria-colindex=${column + 2}
    aria-colspan=${span ? span.right - span.left + 1 : nothing}
    aria-rowspan=${span ? span.bottom - span.top + 1 : nothing}
    aria-selected=${selected ? 'true' : 'false'}
    aria-readonly=${ui.editable({ row, column }) ? nothing : 'true'}
    data-row=${row}
    data-column=${column}
    style=${styleMap({ ...box, top: '0', ...cellStyle(style) })}
  >${text}${data?.note ? html`<span class="note-mark" aria-hidden="true"></span>` : nothing}</div>`;
}

function rowCells(frame: Frame, row: number): unknown[] {
  return frame.columns.map((column) => {
    const merge = frame.merges.find((m) => rectContains(m, row, column));
    if (!merge) return cell(frame, row, column);
    return merge.top === row && merge.left === column
      ? cell(frame, row, column, merge)
      : nothing;
  });
}

function resizer(kind: 'column' | 'row', index: number) {
  return html`<span
    class="resizer ${kind}"
    data-resize=${kind}
    data-index=${index}
    aria-hidden="true"
  ></span>`;
}

function headerRow(frame: Frame): TemplateResult {
  const { ui, range } = frame;
  const { columns } = ui.layout;
  return html`<div class="row header" role="row" aria-rowindex="1" style=${styleMap({ top: '0', height: px(columnHeaderHeight) })}>
    <div class="corner" role="columnheader" aria-colindex="1" data-corner aria-label=${ui.text('selectAll')}></div>
    ${repeat(
      frame.columns,
      (c) => c,
      (column) => html`<div
        class="column-header ${column >= range.left && column <= range.right ? 'selected' : ''} ${column < columns.frozen ? 'frozen-column' : ''}"
        part="column-header"
        role="columnheader"
        aria-colindex=${column + 2}
        data-column-header=${column}
        style=${styleMap({
          'inset-inline-start': px(columnX(ui, column)),
          width: px(columns.size(column)),
        })}
      >${indexToColumnLetters(column)}${resizer('column', column)}</div>`,
    )}
  </div>`;
}

function dataRow(frame: Frame, row: number): TemplateResult {
  const { ui, range } = frame;
  const { rows } = ui.layout;
  return html`<div
    class="row"
    role="row"
    aria-rowindex=${row + 2}
    style=${styleMap({ top: px(rowY(ui, row)), height: px(rows.size(row)) })}
  >
    <div
      class="row-header ${row >= range.top && row <= range.bottom ? 'selected' : ''} ${row < rows.frozen ? 'frozen-row' : ''}"
      part="row-header"
      role="rowheader"
      aria-colindex="1"
      data-row-header=${row}
    >${row + 1}${resizer('row', row)}</div>
    ${rowCells(frame, row)}
  </div>`;
}

const sorted = (set: Set<number>) => [...set].sort((a, b) => a - b);

/** The indexes to draw, with the active cell and the anchors of visible merges. */
function frameOf(ui: SpreadsheetUi): Frame {
  const { rows, columns } = ui.layout;
  const view = ui.viewport;
  const shownRows = new Set(rows.visible(ui.scrollTop, view.height));
  const shownColumns = new Set(columns.visible(ui.scrollLeft, view.width));
  const window = {
    top: Math.min(...shownRows),
    bottom: Math.max(...shownRows),
    left: Math.min(...shownColumns),
    right: Math.max(...shownColumns),
  };
  const merges = ui.session.sheet.meta.merges.map((m) => parseRect(m)!);
  for (const m of merges)
    if (rectsTouch(m, window)) {
      shownRows.add(m.top);
      shownColumns.add(m.left);
    }
  const { active } = ui.session.selection;
  if (!rows.hidden.has(active.row)) shownRows.add(active.row);
  if (!columns.hidden.has(active.column)) shownColumns.add(active.column);
  return {
    ui,
    rows: sorted(shownRows),
    columns: sorted(shownColumns),
    range: ui.session.range,
    merges,
    found: ui.tools?.foundKeys(ui) ?? new Set<number>(),
  };
}

function outlines(ui: SpreadsheetUi) {
  const range = ui.session.range;
  const target = ui.drag?.target;
  const end = blockStyle(ui, range);
  return html`<div class="outline" style=${styleMap(end)}>
      ${ui.host.readonly
        ? nothing
        : html`<span class="fill-handle" data-fill aria-hidden="true"></span>`}
    </div>
    ${target ? html`<div class="outline preview" style=${styleMap(blockStyle(ui, target))}></div>` : nothing}`;
}

/** Whether a cell is inside the window, so that its comment can point at it. */
function onScreen(ui: SpreadsheetUi, row: number, column: number): boolean {
  const x = columnX(ui, column) - rowHeaderWidth;
  const y = rowY(ui, row) - columnHeaderHeight;
  return x >= 0 && y >= 0 && x < ui.viewport.width && y < ui.viewport.height;
}

function note(ui: SpreadsheetUi) {
  const { row, column } = ui.session.selection.active;
  const text = ui.session.sheet.cells.get(cellKey(row, column))?.note;
  if (text === undefined || ui.editor || !onScreen(ui, row, column)) return nothing;
  const style = {
    'inset-inline-start': px(columnX(ui, column) + ui.layout.columns.size(column) + 4),
    top: px(rowY(ui, row)),
  };
  const label = `${ui.text('comment')} ${formatAddress(row, column)}`;
  // One line: the box keeps the line breaks of the comment.
  return html`<div class="note" part="comment" role="note" aria-label=${label} style=${styleMap(style)}><slot name="comment">${text}</slot></div>`;
}

export function renderCells(
  ui: SpreadsheetUi,
  editor: unknown,
): TemplateResult {
  const frame = frameOf(ui);
  return html`${headerRow(frame)}
    ${repeat(
      frame.rows,
      (r) => r,
      (row) => dataRow(frame, row),
    )}
    ${outlines(ui)} ${editor} ${note(ui)}`;
}
