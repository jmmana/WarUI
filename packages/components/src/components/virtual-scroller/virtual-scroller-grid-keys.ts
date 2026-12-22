import { VirtualScrollerGridRender } from './virtual-scroller-grid-render.js';

/** Positions cells and handles grid keys. */
export abstract class VirtualScrollerGridKeys extends VirtualScrollerGridRender {
  protected placeGrid(el: HTMLElement): void {
    const { rows, cols } = this.grid();
    const sizer = el.querySelector<HTMLElement>('.sizer');
    el.style.setProperty('height', `${this.height}px`);
    el.style.setProperty('width', `${this.width || 400}px`);
    sizer?.style.setProperty('height', `${rows.totalSize}px`);
    sizer?.style.setProperty('width', `${cols.totalSize}px`);
    const head = Math.min(this.headerRows, this.totalItems);
    const foot = Math.min(this.footerRows, this.totalItems - head);
    const rtl = this.rtl;
    for (const node of el.querySelectorAll<HTMLElement>('.cell')) {
      const r = Number(node.dataset.row);
      const c = Number(node.dataset.col);
      let top = rows.offset(r);
      if (r < head) top += this.scrollOffset;
      else if (r >= this.totalItems - foot)
        top += this.scrollOffset + this.height - rows.totalSize;
      let left = cols.offset(c);
      if (c < this.pinnedStartColumns) left += this.scrollCross;
      else if (c >= this.columnCount - this.pinnedEndColumns)
        left += this.scrollCross + (this.width || 400) - cols.totalSize;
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
      if (r < head || c < this.pinnedStartColumns)
        node.setAttribute('data-pinned', '');
      const here =
        this.interactive &&
        this.activeCell[0] === r &&
        this.activeCell[1] === c;
      for (const inner of node.querySelectorAll<HTMLElement>(
        'button, a[href], input, select, textarea',
      ))
        inner.setAttribute('tabindex', here ? '0' : '-1');
    }
  }

  protected cellId(r: number, c: number): string {
    return `${this.uid}-cell-${r}-${c}`;
  }

  protected cellEl(r: number, c: number): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>(
      `[data-row="${r}"][data-col="${c}"]`,
    );
  }

  protected readonly onGridKey = (event: KeyboardEvent): void => {
    const [cr, cc] = this.activeCell;
    if (this.handleCellEntry(event, cr, cc)) return;
    const rowLast = this.totalItems - 1;
    const colLast = this.columnCount - 1;
    const next = this.getCellTarget(event);
    if (!next) return;
    event.preventDefault();
    const previous = this.activeCell;
    this.activeCell = [
      Math.max(0, Math.min(rowLast, next[0])),
      Math.max(0, Math.min(colLast, next[1])),
    ];
    if (
      previous[0] !== this.activeCell[0] ||
      previous[1] !== this.activeCell[1]
    )
      this.send('activecellchange', {
        row: this.activeCell[0],
        col: this.activeCell[1],
        previous,
      });
    this.requestUpdate();
    const [nr, nc] = this.activeCell;
    void this.scrollToCell(nr, nc, 'auto')
      .then(() => this.updateComplete)
      .then(() => {
        if (this.focusModel === 'roving')
          this.cellEl(nr, nc)?.focus({ preventScroll: true });
      });
  };

  /** Enters and leaves a cell; true when the key was used. */
  protected handleCellEntry(
    event: KeyboardEvent,
    cr: number,
    cc: number,
  ): boolean {
    if (this.interactive) {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.interactive = false;
        this.placeGrid(this.viewportEl!);
        (this.cellEl(cr, cc) ?? this.viewportEl)?.focus({
          preventScroll: true,
        });
      }
      return true;
    }
    if (
      (event.key === 'Enter' || event.key === 'F2') &&
      this.cellInteractionMode === 'enter'
    ) {
      const inner = this.cellEl(cr, cc)?.querySelector<HTMLElement>(
        'button, a[href], input, select, textarea, [tabindex]',
      );
      if (inner) {
        event.preventDefault();
        this.interactive = true;
        this.placeGrid(this.viewportEl!);
        inner.focus();
      }
      return true;
    }
    return false;
  }

  /** The cell a navigation key points at. */
  protected getCellTarget(event: KeyboardEvent): [number, number] | null {
    const rowLast = this.totalItems - 1;
    const colLast = this.columnCount - 1;
    const [row, col] = this.activeCell;
    const forward = this.rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = this.rtl ? 'ArrowRight' : 'ArrowLeft';
    const page = Math.max(1, Math.floor(this.height / this.itemSize) - 1);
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
}
