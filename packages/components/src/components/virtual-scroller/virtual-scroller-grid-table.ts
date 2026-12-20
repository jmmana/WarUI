import { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { getViewportEl } from './virtual-scroller-viewport-metrics.js';
import { handleColumnSize } from './virtual-scroller-masonry.js';
import { handleSlotOf } from './virtual-scroller-physical-offsets.js';

/** Executes placeGrid for WarVirtualScroller. */
export function handlePlaceGrid(host: VirtualScrollerHost, el: HTMLElement): void {
  const { rows, cols } = handleGrid(host);
  const sizer = el.querySelector<HTMLElement>('.sizer');
  el.style.setProperty('height', `${host.height}px`);
  el.style.setProperty('width', `${host.width || 400}px`);
  sizer?.style.setProperty('height', `${rows.totalSize}px`);
  sizer?.style.setProperty('width', `${cols.totalSize}px`);
  const head = Math.min(host.headerRows, host.totalItems);
  const foot = Math.min(host.footerRows, host.totalItems - head);
  const rtl = host.rtl;
  for (const node of el.querySelectorAll<HTMLElement>('.cell')) {
    const r = Number(node.dataset.row);
    const c = Number(node.dataset.col);
    let top = rows.offset(r);
    if (r < head) top += host.scrollOffset;
    else if (r >= host.totalItems - foot)
      top += host.scrollOffset + host.height - rows.totalSize;
    let left = cols.offset(c);
    if (c < host.pinnedStartColumns) left += host.scrollCross;
    else if (c >= host.columnCount - host.pinnedEndColumns)
      left += host.scrollCross + (host.width || 400) - cols.totalSize;
    node.style.setProperty('top', `${top}px`);
    node.style.setProperty(rtl ? 'right' : 'left', `${left}px`);
    node.style.setProperty(rtl ? 'left' : 'right', 'auto');
    node.style.setProperty(
      'height',
      `${rows.offset(r + 1) - rows.offset(r)}px`,
    );
    node.style.setProperty(
      'width',
      `${cols.offset(c + 1) - cols.offset(c)}px`,
    );
    if (r < head || c < host.pinnedStartColumns)
      node.setAttribute('data-pinned', '');
    const here =
      host.interactive &&
      host.activeCell[0] === r &&
      host.activeCell[1] === c;
    for (const inner of node.querySelectorAll<HTMLElement>(
      'button, a[href], input, select, textarea',
    ))
      inner.setAttribute('tabindex', here ? '0' : '-1');
  }
}

/** Executes cellId for WarVirtualScroller. */
export function handleCellId(host: VirtualScrollerHost, r: number, c: number): string {
  return `${host.uid}-cell-${r}-${c}`;
}

/** Executes cellEl for WarVirtualScroller. */
export function handleCellEl(host: VirtualScrollerHost, r: number, c: number): HTMLElement | null {
  return host.renderRoot.querySelector<HTMLElement>(
    `[data-row="${r}"][data-col="${c}"]`,
  );
}

/** Handles keys while focus is inside a cell: Escape leaves it. */
function handleInteractiveCellKey(host: VirtualScrollerHost, event: KeyboardEvent): void {
  if (event.key !== 'Escape') return;
  const [cr, cc] = host.activeCell;
  event.preventDefault();
  host.interactive = false;
  handlePlaceGrid(host, getViewportEl(host)!);
  (handleCellEl(host, cr, cc) ?? getViewportEl(host))?.focus({
    preventScroll: true,
  });
}

/** Enters the active cell's inner control with Enter or F2. */
function handleEnterCellKey(host: VirtualScrollerHost, event: KeyboardEvent): void {
  const [cr, cc] = host.activeCell;
  const inner = handleCellEl(host, cr, cc)?.querySelector<HTMLElement>(
    'button, a[href], input, select, textarea, [tabindex]',
  );
  if (!inner) return;
  event.preventDefault();
  host.interactive = true;
  handlePlaceGrid(host, getViewportEl(host)!);
  inner.focus();
}

/** Resolves the target cell for a navigation key, or null for other keys. */
function resolveGridMove(host: VirtualScrollerHost, event: KeyboardEvent): [number, number] | null {
  const rowLast = host.totalItems - 1;
  const colLast = host.columnCount - 1;
  const [row, col] = host.activeCell;
  const forward = host.rtl ? 'ArrowLeft' : 'ArrowRight';
  const back = host.rtl ? 'ArrowRight' : 'ArrowLeft';
  const page = Math.max(1, Math.floor(host.height / host.itemSize) - 1);
  if (event.key === 'ArrowDown') return [row + 1, col];
  if (event.key === 'ArrowUp') return [row - 1, col];
  if (event.key === forward) return [row, col + 1];
  if (event.key === back) return [row, col - 1];
  if (event.key === 'PageDown') return [row + page, col];
  if (event.key === 'PageUp') return [row - page, col];
  if (event.key === 'Home') return event.ctrlKey ? [0, 0] : [row, 0];
  if (event.key === 'End')
    return event.ctrlKey ? [rowLast, colLast] : [row, colLast];
  return null;
}

/** Moves the active cell, emits the change and scrolls it into view. */
function moveActiveCell(host: VirtualScrollerHost, next: [number, number]): void {
  const previous = host.activeCell;
  host.activeCell = [
    Math.max(0, Math.min(host.totalItems - 1, next[0])),
    Math.max(0, Math.min(host.columnCount - 1, next[1])),
  ];
  if (previous[0] !== host.activeCell[0] || previous[1] !== host.activeCell[1])
    host.send('activecellchange', {
      row: host.activeCell[0],
      col: host.activeCell[1],
      previous,
    });
  host.requestUpdate();
  const [nr, nc] = host.activeCell;
  void host.scrollToCell(nr, nc, 'auto')
    .then(() => host.updateComplete)
    .then(() => {
      if (host.focusModel === 'roving')
        handleCellEl(host, nr, nc)?.focus({ preventScroll: true });
    });
}

/** Handles onGridKey callback for WarVirtualScroller. */
export function handleGridKey(host: VirtualScrollerHost, event: KeyboardEvent): void {
  if (host.interactive) return handleInteractiveCellKey(host, event);
  if (
    (event.key === 'Enter' || event.key === 'F2') &&
    host.cellInteractionMode === 'enter'
  )
    return handleEnterCellKey(host, event);
  const next = resolveGridMove(host, event);
  if (!next) return;
  event.preventDefault();
  moveActiveCell(host, next);
}

/** Executes grid for WarVirtualScroller. */
export function handleGrid(host: VirtualScrollerHost): { rows: VirtualAxis; cols: VirtualAxis } {
  const rowCount = host.totalItems;
  const key = [
    rowCount,
    host.columnCount,
    host.itemSize,
    host.headerRows,
    host.footerRows,
    host.pinnedStartColumns,
    host.pinnedEndColumns,
    typeof host.columnWidth === 'function' ? 'fn' : host.columnWidth,
    host.itemSizes ? 'sizes' : '',
  ].join('|');
  if (key !== host.gridKey || !host.gridRows || !host.gridCols) {
    host.gridKey = key;
    const head = Math.min(host.headerRows, rowCount);
    const foot = Math.min(host.footerRows, rowCount - head);
    const rows = new VirtualAxis({
      count: rowCount,
      estimate: host.itemSize,
      pinnedStart: head,
      pinnedEnd: foot,
    });
    const base =
      typeof host.columnWidth === 'function' ? 120 : host.columnWidth;
    const cols = new VirtualAxis({
      count: host.columnCount,
      estimate: Math.max(1, base),
      pinnedStart: Math.min(host.pinnedStartColumns, host.columnCount),
      pinnedEnd: Math.min(host.pinnedEndColumns, host.columnCount),
    });
    for (let c = 0; c < host.columnCount; c++)
      if (handleColumnSize(host, c) !== Math.max(1, base))
        cols.measure(c, handleColumnSize(host, c), 0, 1);
    if (host.itemSizes)
      for (let r = 0; r < rowCount; r++) {
        const size = handleSlotOf(host, r) - host.gap;
        if (size !== host.itemSize) rows.measure(r, size, 0, 1);
      }
    host.gridRows = rows;
    host.gridCols = cols;
  }
  return { rows: host.gridRows, cols: host.gridCols };
}
