/** Grid: the two-axis layout with its cells and keyboard movement (`layout="grid"`). */
import { html, nothing } from 'lit';
import type { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';
import type { WarVirtualScrollerAlign } from '../virtual-scroller-model.js';
import type {
  WarVirtualScrollerResult,
  WarVirtualScrollerScrollOptions,
} from '../virtual-scroller-scroll.js';
import type { WarVirtualScrollerTemplateResult } from '../virtual-scroller-api-types.js';
import type { WarVirtualScroller } from '../war-virtual-scroller.js';

/** Where `scrollToCell` puts the cell. */
export type CellScrollOptions =
  | WarVirtualScrollerAlign
  | (WarVirtualScrollerScrollOptions & {
      rowAlign?: WarVirtualScrollerAlign;
      columnAlign?: WarVirtualScrollerAlign;
    });

/** The internals of the list that the grid reads and writes. */
interface GridHost {
  activeCell: [number, number];
  focusModel: string;
  headerRows: number;
  footerRows: number;
  headerRowCount: number;
  indexBase: number;
  columnCount: number;
  pinnedStartColumns: number;
  pinnedEndColumns: number;
  scrollPaddingInline: number | null;
  scrollCross: number;
  scrollOffset: number;
  height: number;
  width: number;
  itemSize: number;
  rtl: boolean;
  interactive: boolean;
  cellInteractionMode: string;
  labelledBy: string;
  uid: string;
  viewportEl: HTMLElement | null;
  renderRoot: HTMLElement | DocumentFragment;
  updateComplete: Promise<unknown>;
  readonly totalItems: number;
  readonly onScroll: (event: Event) => void;
  renderCell: ((row: number, column: number) => unknown) | null;
  grid(): { rows: VirtualAxis; cols: VirtualAxis };
  getVisibleCells(): ReturnType<WarVirtualScroller['getVisibleCells']>;
  request(
    plan: () => { index: number; offset: number; cross: number },
    options: object,
  ): Promise<WarVirtualScrollerResult>;
  accessibleName(): string;
  describedIds(): string;
  busy(): boolean;
  ariaTotal(): number;
  renderLiveRegions(): WarVirtualScrollerTemplateResult;
  renderPrint(): unknown;
  send(name: string, detail: unknown): boolean;
  requestUpdate(): void;
}

const asGrid = (host: WarVirtualScroller): GridHost =>
  host as unknown as GridHost;

/** The offset of one grid cell on one axis. */
function getVirtualScrollerCellOffset(
  axis: VirtualAxis,
  index: number,
  view: number,
  now: number,
  align: WarVirtualScrollerAlign,
): number {
  return axis.scrollToIndex(
    index,
    align === 'auto' ? 'nearest' : align === 'start' ? 'start' : align,
    now,
    view,
  );
}

/** Scrolls to a cell; `auto` moves only along the axes that need it. */
export function scrollToCell(
  host: WarVirtualScroller,
  row: number,
  column: number,
  options: CellScrollOptions,
): Promise<WarVirtualScrollerResult> {
  const t = asGrid(host);
  const o = typeof options === 'string' ? { align: options } : options;
  const body = getVirtualScrollerCellOffset;
  return t.request(() => {
    const { rows, cols } = t.grid();
    const r = Math.max(0, Math.min(t.totalItems - 1, Math.floor(row)));
    const c = Math.max(0, Math.min(t.columnCount - 1, Math.floor(column)));
    const inline =
      t.scrollPaddingInline ??
      cols.offset(Math.min(t.pinnedStartColumns, t.columnCount));
    const left = body(
      cols,
      c,
      t.width || 400,
      t.scrollCross,
      o.columnAlign ?? o.align ?? 'auto',
    );
    return {
      index: r,
      offset: body(
        rows,
        r,
        t.height,
        t.scrollOffset,
        o.rowAlign ?? o.align ?? 'auto',
      ),
      cross:
        left === t.scrollCross || c < t.pinnedStartColumns
          ? left
          : Math.max(0, left - inline),
    };
  }, o);
}

/** The mounted row and column indices, pinned ones first. */
function listGridIndices(
  cells: ReturnType<WarVirtualScroller['getVisibleCells']>,
): { sorted: number[]; colIndices: number[] } {
  const rowIndices = [
    ...cells.pinnedRows,
    ...Array.from(
      { length: Math.max(0, cells.rowEnd - cells.rowStart) },
      (_, i) => cells.rowStart + i,
    ),
  ];
  const colIndices = [
    ...cells.pinnedColumns,
    ...Array.from(
      { length: Math.max(0, cells.colEnd - cells.colStart) },
      (_, i) => cells.colStart + i,
    ),
  ];
  const sorted = [...new Set(rowIndices)].sort((a, b) => a - b);
  return { sorted, colIndices };
}

/** One grid row with its mounted cells. */
function renderGridRow(
  t: GridHost,
  r: number,
  colIndices: number[],
  roving: boolean,
): WarVirtualScrollerTemplateResult {
  const [ar, ac] = t.activeCell;
  return html`<div
    class="row"
    role="row"
    data-row-index=${r}
    aria-rowindex=${r + t.indexBase + t.headerRowCount}
  >
    ${colIndices.map(
      (c) =>
        html`<div
          class="item cell"
          part="item"
          role=${r < t.headerRows ? 'columnheader' : 'gridcell'}
          id=${formatCellId(t, r, c)}
          tabindex=${roving && r === ar && c === ac ? '0' : '-1'}
          ?data-active=${r === ar && c === ac}
          data-index=${r}
          data-row=${r}
          data-col=${c}
          aria-rowindex=${r + t.indexBase + t.headerRowCount}
          aria-colindex=${c + 1}
        >
          ${t.renderCell ? t.renderCell(r, c) : `${r},${c}`}
        </div>`,
    )}
  </div>`;
}

/** The grid viewport with its header and body rows. */
export function renderGrid(
  host: WarVirtualScroller,
): WarVirtualScrollerTemplateResult {
  const t = asGrid(host);
  const { sorted, colIndices } = listGridIndices(t.getVisibleCells());
  const [ar, ac] = t.activeCell;
  const mounted = sorted.includes(ar) && colIndices.includes(ac);
  const roving = t.focusModel === 'roving';
  const head = sorted.filter((r) => r < t.headerRows);
  const body = sorted.filter((r) => r >= t.headerRows);
  const rowOf = (r: number) => renderGridRow(t, r, colIndices, roving);
  return html`<div
      class="viewport"
      part="viewport"
      tabindex=${roving && mounted ? '-1' : '0'}
      role="grid"
      aria-label=${t.accessibleName() || nothing}
      aria-labelledby=${t.labelledBy || nothing}
      aria-describedby=${t.describedIds() || nothing}
      aria-busy=${t.busy() ? 'true' : nothing}
      aria-rowcount=${t.ariaTotal() < 0 ? -1 : t.ariaTotal() + t.headerRowCount}
      aria-colcount=${t.columnCount}
      aria-activedescendant=${t.focusModel === 'activedescendant' && mounted ? formatCellId(t, ar, ac) : nothing}
      @scroll=${t.onScroll}
      @keydown=${(e: KeyboardEvent) => handleGridKey(host, e)}
    >
      <div class="sizer" part="sizer" role="presentation">
        ${head.length ? html`<div class="rowgroup" role="rowgroup">${head.map(rowOf)}</div>` : nothing}
        <div class="rowgroup" role="rowgroup">${body.map(rowOf)}</div>
      </div>
    </div>
    ${t.renderLiveRegions()} ${t.renderPrint()}`;
}

/** Positions the sizer and the mounted cells. */
export function placeGrid(host: WarVirtualScroller, el: HTMLElement): void {
  const t = asGrid(host);
  const { rows, cols } = t.grid();
  const sizer = el.querySelector<HTMLElement>('.sizer');
  el.style.setProperty('height', `${t.height}px`);
  el.style.setProperty('width', `${t.width || 400}px`);
  sizer?.style.setProperty('height', `${rows.totalSize}px`);
  sizer?.style.setProperty('width', `${cols.totalSize}px`);
  const head = Math.min(t.headerRows, t.totalItems);
  const foot = Math.min(t.footerRows, t.totalItems - head);
  const rtl = t.rtl;
  for (const node of el.querySelectorAll<HTMLElement>('.cell')) {
    const r = Number(node.dataset.row);
    const c = Number(node.dataset.col);
    let top = rows.offset(r);
    if (r < head) top += t.scrollOffset;
    else if (r >= t.totalItems - foot)
      top += t.scrollOffset + t.height - rows.totalSize;
    let left = cols.offset(c);
    if (c < t.pinnedStartColumns) left += t.scrollCross;
    else if (c >= t.columnCount - t.pinnedEndColumns)
      left += t.scrollCross + (t.width || 400) - cols.totalSize;
    node.style.setProperty('top', `${top}px`);
    node.style.setProperty(rtl ? 'right' : 'left', `${left}px`);
    node.style.setProperty(rtl ? 'left' : 'right', 'auto');
    node.style.setProperty(
      'height',
      `${rows.offset(r + 1) - rows.offset(r)}px`,
    );
    node.style.setProperty('width', `${cols.offset(c + 1) - cols.offset(c)}px`);
    if (r < head || c < t.pinnedStartColumns)
      node.setAttribute('data-pinned', '');
    const here =
      t.interactive && t.activeCell[0] === r && t.activeCell[1] === c;
    for (const inner of node.querySelectorAll<HTMLElement>(
      'button, a[href], input, select, textarea',
    ))
      inner.setAttribute('tabindex', here ? '0' : '-1');
  }
}

/** The element id of one cell. */
function formatCellId(t: GridHost, r: number, c: number): string {
  return `${t.uid}-cell-${r}-${c}`;
}

/** The mounted element of one cell. */
function findCell(t: GridHost, r: number, c: number): HTMLElement | null {
  return t.renderRoot.querySelector<HTMLElement>(
    `[data-row="${r}"][data-col="${c}"]`,
  );
}

/** Moves the active cell for a navigation key and focuses it. */
function handleGridKey(host: WarVirtualScroller, event: KeyboardEvent): void {
  const t = asGrid(host);
  const [cr, cc] = t.activeCell;
  if (handleCellEntry(host, event, cr, cc)) return;
  const next = findCellTarget(t, event);
  if (!next) return;
  event.preventDefault();
  const previous = t.activeCell;
  t.activeCell = [
    Math.max(0, Math.min(t.totalItems - 1, next[0])),
    Math.max(0, Math.min(t.columnCount - 1, next[1])),
  ];
  if (previous[0] !== t.activeCell[0] || previous[1] !== t.activeCell[1])
    t.send('activecellchange', {
      row: t.activeCell[0],
      col: t.activeCell[1],
      previous,
    });
  t.requestUpdate();
  const [nr, nc] = t.activeCell;
  void scrollToCell(host, nr, nc, 'auto')
    .then(() => t.updateComplete)
    .then(() => {
      if (t.focusModel === 'roving')
        findCell(t, nr, nc)?.focus({ preventScroll: true });
    });
}

/** Enters and leaves a cell; true when the key was used. */
function handleCellEntry(
  host: WarVirtualScroller,
  event: KeyboardEvent,
  cr: number,
  cc: number,
): boolean {
  const t = asGrid(host);
  if (t.interactive) {
    if (event.key === 'Escape') {
      event.preventDefault();
      t.interactive = false;
      placeGrid(host, t.viewportEl!);
      (findCell(t, cr, cc) ?? t.viewportEl)?.focus({
        preventScroll: true,
      });
    }
    return true;
  }
  if (
    (event.key === 'Enter' || event.key === 'F2') &&
    t.cellInteractionMode === 'enter'
  ) {
    const inner = findCell(t, cr, cc)?.querySelector<HTMLElement>(
      'button, a[href], input, select, textarea, [tabindex]',
    );
    if (inner) {
      event.preventDefault();
      t.interactive = true;
      placeGrid(host, t.viewportEl!);
      inner.focus();
    }
    return true;
  }
  return false;
}

/** The cell a navigation key points at. */
function findCellTarget(
  t: GridHost,
  event: KeyboardEvent,
): [number, number] | null {
  const rowLast = t.totalItems - 1;
  const colLast = t.columnCount - 1;
  const [row, col] = t.activeCell;
  const forward = t.rtl ? 'ArrowLeft' : 'ArrowRight';
  const back = t.rtl ? 'ArrowRight' : 'ArrowLeft';
  const page = Math.max(1, Math.floor(t.height / t.itemSize) - 1);
  let next: [number, number] | null = null;
  if (event.key === 'ArrowDown') next = [row + 1, col];
  else if (event.key === 'ArrowUp') next = [row - 1, col];
  else if (event.key === forward) next = [row, col + 1];
  else if (event.key === back) next = [row, col - 1];
  else if (event.key === 'PageDown') next = [row + page, col];
  else if (event.key === 'PageUp') next = [row - page, col];
  else if (event.key === 'Home') next = event.ctrlKey ? [0, 0] : [row, 0];
  else if (event.key === 'End')
    next = event.ctrlKey ? [rowLast, colLast] : [row, colLast];
  return next;
}
