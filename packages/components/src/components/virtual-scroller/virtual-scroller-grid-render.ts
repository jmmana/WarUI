import { html, nothing } from 'lit';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import type { WarVirtualScrollerTemplateResult } from './virtual-scroller-public-types.js';
import { handleCellId, handleGrid } from './virtual-scroller-grid-table.js';
import { formatDescribedIds, handleAccessibleName, handleAriaTotal, handleBusy } from './virtual-scroller-a11y-roles.js';
import { renderPrint } from './virtual-scroller-printing.js';

/** Executes getVisibleCells for WarVirtualScroller. */
export function getVisibleCells(host: VirtualScrollerHost): { rowStart: number; rowEnd: number; colStart: number; colEnd: number; pinnedRows: number[]; pinnedColumns: number[]; } {
  const { rows, cols } = handleGrid(host);
  const r = rows.visibleRange(host.scrollOffset, host.height);
  const c = cols.visibleRange(host.scrollCross, host.width || 400);
  const extra = Math.max(0, host.overscan);
  const list = (
    a: { start: number; end: number },
    b: { start: number; end: number },
  ) => [
    ...Array.from({ length: a.end - a.start }, (_, i) => a.start + i),
    ...Array.from({ length: b.end - b.start }, (_, i) => b.start + i),
  ];
  return {
    rowStart: Math.max(r.pinnedStart.end, r.visible.start - extra),
    rowEnd: Math.min(r.pinnedEnd.start, r.visible.end + extra),
    colStart: Math.max(c.pinnedStart.end, c.visible.start - extra),
    colEnd: Math.min(c.pinnedEnd.start, c.visible.end + extra),
    pinnedRows: list(r.pinnedStart, r.pinnedEnd),
    pinnedColumns: list(c.pinnedStart, c.pinnedEnd),
  };
}

/** Executes getGridSize for WarVirtualScroller. */
export function getGridSize(host: VirtualScrollerHost): { width: number; height: number } {
  const { rows, cols } = handleGrid(host);
  return { width: cols.totalSize, height: rows.totalSize };
}

/** Executes renderGrid for WarVirtualScroller. */
export function renderGrid(host: VirtualScrollerHost): WarVirtualScrollerTemplateResult {
  const cells = host.getVisibleCells();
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
  const [ar, ac] = host.activeCell;
  const mounted = sorted.includes(ar) && colIndices.includes(ac);
  const roving = host.focusModel === 'roving';
  const head = sorted.filter((r) => r < host.headerRows);
  const body = sorted.filter((r) => r >= host.headerRows);
  const rowOf = (r: number) =>
    html`<div
      class="row"
      role="row"
      data-row-index=${r}
      aria-rowindex=${r + host.indexBase + host.headerRowCount}
    >
      ${colIndices.map(
        (c) =>
          html`<div
            class="item cell"
            part="item"
            role=${r < host.headerRows ? 'columnheader' : 'gridcell'}
            id=${handleCellId(host, r, c)}
            tabindex=${roving && r === ar && c === ac ? '0' : '-1'}
            ?data-active=${r === ar && c === ac}
            data-index=${r}
            data-row=${r}
            data-col=${c}
            aria-rowindex=${r + host.indexBase + host.headerRowCount}
            aria-colindex=${c + 1}
          >
            ${host.renderCell ? host.renderCell(r, c) : `${r},${c}`}
          </div>`,
      )}
    </div>`;
  return html`<div
      class="viewport"
      part="viewport"
      tabindex=${roving && mounted ? '-1' : '0'}
      role="grid"
      aria-label=${handleAccessibleName(host) || nothing}
      aria-labelledby=${host.labelledBy || nothing}
      aria-describedby=${formatDescribedIds(host) || nothing}
      aria-busy=${handleBusy(host) ? 'true' : nothing}
      aria-rowcount=${handleAriaTotal(host) < 0 ? -1 : handleAriaTotal(host) + host.headerRowCount}
      aria-colcount=${host.columnCount}
      aria-activedescendant=${host.focusModel === 'activedescendant' && mounted ? handleCellId(host, ar, ac) : nothing}
      @scroll=${host.onScroll}
      @keydown=${host.onGridKey}
    >
      <div class="sizer" part="sizer" role="presentation">
        ${head.length ? html`<div class="rowgroup" role="rowgroup">${head.map(rowOf)}</div>` : nothing}
        <div class="rowgroup" role="rowgroup">${body.map(rowOf)}</div>
      </div>
    </div>
    <div
      class="srlive"
      data-live="polite"
      aria-live="polite"
      aria-atomic="true"
    ></div>
    <div
      class="srlive"
      data-live="assertive"
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    ></div>
    ${host.showKeyboardHint ? html`<div id="${host.uid}-hint" class=${host.keyboardHintVisible ? 'hint' : 'srlive'} part="hint">${host.t('keyboardHint')}</div>` : nothing}
    ${renderPrint(host)}`;
}
