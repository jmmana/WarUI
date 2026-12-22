import { html, nothing } from 'lit';
import { VirtualScrollerGridModel } from './virtual-scroller-grid-model.js';
import type { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';
import type { WarVirtualScrollerAlign } from './virtual-scroller-model.js';
import type { WarVirtualScrollerResult, WarVirtualScrollerScrollOptions } from './virtual-scroller-scroll.js';
import type { WarVirtualScrollerTemplateResult } from './virtual-scroller-api-types.js';
import type { WarVirtualScroller } from './war-virtual-scroller.js';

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

/** Renders the grid layout. */
export abstract class VirtualScrollerGridRender extends VirtualScrollerGridModel {
  /** Scrolls to a cell; `auto` moves only along the axes that need it. */
  scrollToCell(
    row: number,
    column: number,
    options:
      | WarVirtualScrollerAlign
      | (WarVirtualScrollerScrollOptions & {
          rowAlign?: WarVirtualScrollerAlign;
          columnAlign?: WarVirtualScrollerAlign;
        }) = 'auto',
  ): Promise<WarVirtualScrollerResult> {
    const o = typeof options === 'string' ? { align: options } : options;
    const body = getVirtualScrollerCellOffset;
    return this.request(() => {
      const { rows, cols } = this.grid();
      const r = Math.max(0, Math.min(this.totalItems - 1, Math.floor(row)));
      const c = Math.max(0, Math.min(this.columnCount - 1, Math.floor(column)));
      const inline =
        this.scrollPaddingInline ??
        cols.offset(Math.min(this.pinnedStartColumns, this.columnCount));
      const left = body(
        cols,
        c,
        this.width || 400,
        this.scrollCross,
        o.columnAlign ?? o.align ?? 'auto',
      );
      return {
        index: r,
        offset: body(
          rows,
          r,
          this.height,
          this.scrollOffset,
          o.rowAlign ?? o.align ?? 'auto',
        ),
        cross:
          left === this.scrollCross || c < this.pinnedStartColumns
            ? left
            : Math.max(0, left - inline),
      };
    }, o);
  }

  protected renderGrid(): WarVirtualScrollerTemplateResult {
    const cells = this.getVisibleCells();
    const { sorted, colIndices } = this.getGridIndices(cells);
    const [ar, ac] = this.activeCell;
    const mounted = sorted.includes(ar) && colIndices.includes(ac);
    const roving = this.focusModel === 'roving';
    const head = sorted.filter((r) => r < this.headerRows);
    const body = sorted.filter((r) => r >= this.headerRows);
    const rowOf = (r: number) =>
      this.renderGridRow(r, colIndices, roving);
    return html`<div
        class="viewport"
        part="viewport"
        tabindex=${roving && mounted ? '-1' : '0'}
        role="grid"
        aria-label=${this.accessibleName() || nothing}
        aria-labelledby=${this.labelledBy || nothing}
        aria-describedby=${this.describedIds() || nothing}
        aria-busy=${this.busy() ? 'true' : nothing}
        aria-rowcount=${this.ariaTotal() < 0 ? -1 : this.ariaTotal() + this.headerRowCount}
        aria-colcount=${this.columnCount}
        aria-activedescendant=${this.focusModel === 'activedescendant' && mounted ? this.cellId(ar, ac) : nothing}
        @scroll=${this.onScroll}
        @keydown=${this.onGridKey}
      >
        <div class="sizer" part="sizer" role="presentation">
          ${head.length ? html`<div class="rowgroup" role="rowgroup">${head.map(rowOf)}</div>` : nothing}
          <div class="rowgroup" role="rowgroup">${body.map(rowOf)}</div>
        </div>
      </div>
      ${this.renderLiveRegions()}
      ${this.renderPrint()}`;
  }

  /** The mounted row and column indices, pinned ones first. */
  protected getGridIndices(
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
  protected renderGridRow(
    r: number,
    colIndices: number[],
    roving: boolean,
  ): WarVirtualScrollerTemplateResult {
    const [ar, ac] = this.activeCell;
      return html`<div
        class="row"
        role="row"
        data-row-index=${r}
        aria-rowindex=${r + this.indexBase + this.headerRowCount}
      >
        ${colIndices.map(
          (c) =>
            html`<div
              class="item cell"
              part="item"
              role=${r < this.headerRows ? 'columnheader' : 'gridcell'}
              id=${this.cellId(r, c)}
              tabindex=${roving && r === ar && c === ac ? '0' : '-1'}
              ?data-active=${r === ar && c === ac}
              data-index=${r}
              data-row=${r}
              data-col=${c}
              aria-rowindex=${r + this.indexBase + this.headerRowCount}
              aria-colindex=${c + 1}
            >
              ${this.renderCell ? this.renderCell(r, c) : `${r},${c}`}
            </div>`,
        )}
      </div>`;
  }

  /** The live regions and the keyboard hint. */
  protected renderLiveRegions(): WarVirtualScrollerTemplateResult {
    return html`<div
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
      ${this.showKeyboardHint ? html`<div id="${this.uid}-hint" class=${this.keyboardHintVisible ? 'hint' : 'srlive'} part="hint">${this.t('keyboardHint')}</div>` : nothing}`;
  }

  protected abstract accessibleName(): string;
  protected abstract describedIds(): string;
  protected abstract busy(): boolean;
  protected abstract ariaTotal(): number;
  protected abstract cellId(r: number, c: number): string;
  protected abstract readonly onGridKey: (event: KeyboardEvent) => void;
  protected abstract renderPrint(): WarVirtualScrollerTemplateResult | typeof nothing;
  protected abstract t(key: string, values?: Record<string, string | number>): string;
}
