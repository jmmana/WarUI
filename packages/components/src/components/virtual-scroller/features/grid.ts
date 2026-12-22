/** Grid: the two-axis layout with its cells and keyboard movement (`layout="grid"`). */
import { html, nothing } from 'lit';
import {
  getGridHost,
  formatCellId,
  handleGridKey,
} from '../virtual-scroller-cell-movement.js';
import type { GridHost } from '../virtual-scroller-cell-movement.js';
import type { WarVirtualScrollerTemplateResult } from '../virtual-scroller-api-types.js';
import type { WarVirtualScroller } from '../war-virtual-scroller.js';

export {
  handleCellScroll,
  updateGridPlacement,
} from '../virtual-scroller-cell-movement.js';
export type { CellScrollOptions } from '../virtual-scroller-cell-movement.js';

/** The mounted row and column indices, pinned ones first. */
function getGridIndices(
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
  const t = getGridHost(host);
  const { sorted, colIndices } = getGridIndices(t.getVisibleCells());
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
