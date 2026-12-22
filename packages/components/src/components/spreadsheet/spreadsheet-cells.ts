/** The template of the grid: headers, the visible cells, selection and editor. */
import { html, nothing, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { repeat } from 'lit/directives/repeat.js';
import { isSheetError } from '@warlockcode/warui-core/grid/sheet-errors';
import {
  cellKey,
  indexToColumnLetters,
  parseRect,
  rectContains,
  rectsTouch,
  type CellRect,
} from '@warlockcode/warui-core/spreadsheet/address';
import { COLUMN_HEADER_HEIGHT } from './spreadsheet-layout.js';
import type { SpreadsheetUi } from './spreadsheet-ui.js';
import { getCellStyle } from './spreadsheet-cell-style.js';
import {
  formatPixels,
  getBlockStyle,
  getCellId,
  getColumnX,
  getRowY,
} from './spreadsheet-geometry.js';
import { renderNote, renderOutlines } from './spreadsheet-overlays.js';

interface Frame {
  readonly ui: SpreadsheetUi;
  readonly rows: readonly number[];
  readonly columns: readonly number[];
  readonly range: CellRect;
  readonly merges: readonly CellRect[];
  readonly found: ReadonlySet<number>;
}

function getCellClasses(
  frame: Frame,
  row: number,
  column: number,
  value: unknown,
  selected: boolean,
  isActive: boolean,
): string {
  const { rows, columns } = frame.ui.layout;
  const classes = [
    'cell',
    typeof value === 'number' ? 'number' : '',
    typeof value === 'boolean' ? 'boolean' : '',
    isSheetError(value) ? 'error' : '',
    selected ? 'selected' : '',
    isActive ? 'active' : '',
    frame.found.has(cellKey(row, column)) ? 'found' : '',
    column < columns.frozen ? 'frozen-column' : '',
    row < rows.frozen ? 'frozen-row' : '',
    column === columns.frozen - 1 ? 'last-frozen-column' : '',
    row === rows.frozen - 1 ? 'last-frozen-row' : '',
  ];
  return classes.filter(Boolean).join(' ');
}

function renderCell(
  frame: Frame,
  row: number,
  column: number,
  span?: CellRect,
) {
  const { ui, range } = frame;
  const { session } = ui;
  const data = session.sheet.cells.get(cellKey(row, column));
  const value = session.value(row, column);
  const text = session.text(row, column);
  const extra = ui.rules?.conditionalStyle(
    session.sheet.meta,
    row,
    column,
    value,
  );
  const style = { ...data?.s, ...extra };
  const active = session.selection.active;
  const isActive = active.row === row && active.column === column;
  const selected = rectContains(range, row, column);
  const box = getBlockStyle(
    ui,
    span ?? { top: row, left: column, bottom: row, right: column },
  );
  const classes = getCellClasses(frame, row, column, value, selected, isActive);
  // Nothing around the text: a wrapped cell keeps white space. An empty one
  // is `nothing`: hydration has no text node to update for ''.
  // prettier-ignore
  return html`<div
    id=${getCellId(row, column)}
    class=${classes}
    part=${isActive ? 'cell active-cell' : 'cell'}
    role="gridcell"
    aria-colindex=${column + 2}
    aria-colspan=${span ? span.right - span.left + 1 : nothing}
    aria-rowspan=${span ? span.bottom - span.top + 1 : nothing}
    aria-selected=${selected ? 'true' : 'false'}
    aria-readonly=${ui.editable({ row, column }) ? nothing : 'true'}
    data-row=${row}
    data-column=${column}
    style=${styleMap({ ...box, top: '0', ...getCellStyle(style) })}
  >${text || nothing}${data?.note ? html`<span class="note-mark" aria-hidden="true"></span>` : nothing}</div>`;
}

function renderRowCells(frame: Frame, row: number): unknown[] {
  return frame.columns.map((column) => {
    const merge = frame.merges.find((m) => rectContains(m, row, column));
    if (!merge) return renderCell(frame, row, column);
    return merge.top === row && merge.left === column
      ? renderCell(frame, row, column, merge)
      : nothing;
  });
}

function renderResizer(kind: 'column' | 'row', index: number) {
  return html`<span
    class="resizer ${kind}"
    data-resize=${kind}
    data-index=${index}
    aria-hidden="true"
  ></span>`;
}

function renderHeaderRow(frame: Frame): TemplateResult {
  const { ui, range } = frame;
  const { columns } = ui.layout;
  return html`<div
    class="row header"
    role="row"
    aria-rowindex="1"
    style=${styleMap({ top: '0', height: formatPixels(COLUMN_HEADER_HEIGHT) })}
  >
    <div
      class="corner"
      role="columnheader"
      aria-colindex="1"
      data-corner
      aria-label=${ui.text('selectAll')}
    ></div>
    ${repeat(
      frame.columns,
      (c) => c,
      (column) =>
        html`<div
          class="column-header ${column >= range.left && column <= range.right ? 'selected' : ''} ${column < columns.frozen ? 'frozen-column' : ''}"
          part="column-header"
          role="columnheader"
          aria-colindex=${column + 2}
          data-column-header=${column}
          style=${styleMap({
            'inset-inline-start': formatPixels(getColumnX(ui, column)),
            width: formatPixels(columns.size(column)),
          })}
        >
          ${indexToColumnLetters(column)}${renderResizer('column', column)}
        </div>`,
    )}
  </div>`;
}

function renderDataRow(frame: Frame, row: number): TemplateResult {
  const { ui, range } = frame;
  const { rows } = ui.layout;
  return html`<div
    class="row"
    role="row"
    aria-rowindex=${row + 2}
    style=${styleMap({ top: formatPixels(getRowY(ui, row)), height: formatPixels(rows.size(row)) })}
  >
    <div
      class="row-header ${row >= range.top && row <= range.bottom ? 'selected' : ''} ${row < rows.frozen ? 'frozen-row' : ''}"
      part="row-header"
      role="rowheader"
      aria-colindex="1"
      data-row-header=${row}
    >
      ${row + 1}${renderResizer('row', row)}
    </div>
    ${renderRowCells(frame, row)}
  </div>`;
}

const getSorted = (set: Set<number>) => [...set].sort((a, b) => a - b);

/** The indexes to draw, with the active cell and the anchors of visible merges. */
function getFrame(ui: SpreadsheetUi): Frame {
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
    rows: getSorted(shownRows),
    columns: getSorted(shownColumns),
    range: ui.session.range,
    merges,
    found: ui.tools?.foundKeys(ui) ?? new Set<number>(),
  };
}

/** Renders the visible headers and cells of the sheet. */
export function renderCells(
  ui: SpreadsheetUi,
  editor: unknown,
): TemplateResult {
  const frame = getFrame(ui);
  return html`${renderHeaderRow(frame)}
  ${repeat(
    frame.rows,
    (r) => r,
    (row) => renderDataRow(frame, row),
  )}
  ${renderOutlines(ui)} ${editor} ${renderNote(ui)}`;
}
