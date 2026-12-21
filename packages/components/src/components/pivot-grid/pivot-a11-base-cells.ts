import { CELLS } from './pivot-a11-base-state.js';
import { getCellAccessibleName, type WarPivotGridNavPos, getPageRowCount, computeScrollDelta, type WarPivotGridCellHeaders, type WarPivotGridAriaSnapshot } from './pivot-a11.js';
import { PivotA11yStateBase } from './pivot-a11-base-state.js';


/** Cell lookup, focus and snapshots of the controller. */
export class PivotA11yCellsBase extends PivotA11yStateBase {
  /** Keeps keyboard focus on the same header after a re-render. */
  restoreFocusAfterRender(cell: Element | null): void {
    const pos = cell ? this.posOf(cell) : undefined;
    if (pos) {
      this.pending = pos;
      this.h.requestUpdate();
    }
  }


  /** Computed accessible names for value cells, per the configured verbosity. */
  protected nameCells(table: HTMLTableElement): void {
    const o = this.opts;
    if (
      !o.cellAriaVerbosity &&
      !o.cellAriaLabel &&
      o.emptyCellText === undefined &&
      o.errorCellText === undefined
    )
      return;
    for (const td of table.querySelectorAll<HTMLElement>(
      'td[role="gridcell"]',
    )) {
      const formatted = (td.textContent ?? '').replace(/\s+/g, ' ').trim();
      const full = td.getAttribute('title');
      const empty = td.hasAttribute('data-empty') || formatted === '';
      const errored = td.getAttribute('aria-invalid') === 'true';
      const named = getCellAccessibleName(
        {
          value: formatted,
          formatted:
            full && o.cellAriaVerbosity !== 'minimal' ? full : formatted,
          measure: td.dataset.measure ?? '',
          aggregate: td.dataset.aggregate ?? '',
          rowPath: [],
          columnPath: [],
          empty,
          error: errored
            ? (td.getAttribute('aria-description') ?? 'Error')
            : undefined,
        },
        o,
        this.bundle,
      );
      td.setAttribute('aria-label', named.name);
      if (named.description)
        td.setAttribute('aria-description', named.description);
    }
  }


  protected indexCells(tr: HTMLTableRowElement): void {
    let col = 1;
    for (const c of tr.querySelectorAll<HTMLElement>(
      ':scope > th, :scope > td',
    )) {
      if (c.getAttribute('aria-hidden') === 'true') continue;
      c.setAttribute('aria-colindex', String(col));
      const span = Number(c.getAttribute('colspan') ?? '1');
      if (span > 1) c.setAttribute('aria-colspan', String(span));
      else c.removeAttribute('aria-colspan');
      col += Math.max(1, span);
    }
  }


  protected cellAt(pos: WarPivotGridNavPos): HTMLElement | null {
    const table = this.table();
    if (!table) return null;
    const tr = table.querySelector(`tr[aria-rowindex="${pos.row + 1}"]`);
    return (
      tr?.querySelector<HTMLElement>(
        `:scope > [aria-colindex="${pos.col + 1}"]`,
      ) ?? null
    );
  }


  protected posOf(cell: Element): WarPivotGridNavPos | undefined {
    const tr = cell.closest('tr');
    const ri = Number(tr?.getAttribute('aria-rowindex'));
    const ci = Number(cell.getAttribute('aria-colindex'));
    if (!ri || !ci) return undefined;
    return { row: ri - 1, col: ci - 1 };
  }


  protected refreshOneCellTabbable(table: HTMLTableElement): void {
    if (!this.enabled) return;
    const cells = table.querySelectorAll<HTMLElement>(CELLS);
    for (const c of cells) c.tabIndex = -1;
    const target =
      (this.focused && this.cellAt(this.focused)) || this.firstFocusable(table);
    if (target) target.tabIndex = 0;
  }


  protected firstFocusable(table: HTMLTableElement): HTMLElement | null {
    const nav = this.opts.navigableHeaders !== false;
    return (
      (nav
        ? table.querySelector<HTMLElement>('th, td')
        : table.querySelector<HTMLElement>('td[role="gridcell"]')) ??
      table.querySelector<HTMLElement>('th, td')
    );
  }


  /* ------------------------------ dims -------------------------------- */

  protected dims(): {
    rows: number;
    cols: number;
    firstBodyRow: number;
    firstDataCol: number;
    navigableHeaders: boolean;
    pageRows: number;
    rtl: boolean;
  } {
    const table = this.table();
    const hr = this.h.headerRowCount();
    const rows = Number(table?.getAttribute('aria-rowcount') ?? '0');
    const firstBody = table?.querySelector('tbody tr[data-li]');
    const headers = firstBody?.querySelectorAll(':scope > th').length ?? 1;
    const cols =
      Number(table?.getAttribute('aria-colcount') ?? '1') + headers - 1;
    const sc = this.h.shadowRoot?.querySelector<HTMLElement>('.scroller');
    const rowH = firstBody?.getBoundingClientRect().height || 0;
    const vis = sc && rowH ? Math.floor(sc.clientHeight / rowH) - hr : 10;
    return {
      rows,
      cols: Math.max(1, cols),
      firstBodyRow: hr,
      firstDataCol: headers,
      navigableHeaders: this.opts.navigableHeaders !== false,
      pageRows: getPageRowCount(
        this.opts.pageSizeMode,
        this.opts.pageSize,
        vis > 0 ? vis : 10,
      ),
      rtl: false,
    };
  }


  /* ------------------------------ focus ------------------------------- */

  getFocusedCell(): WarPivotGridNavPos | undefined {
    return this.focused ? { ...this.focused } : undefined;
  }


  /** Moves the roving focus to a logical (0-based) cell; renders it if virtualized away. */
  focusCell(row: number, col: number): void {
    const d = this.dims();
    const pos = {
      row: Math.max(0, Math.min(d.rows - 1, row)),
      col: Math.max(0, Math.min(d.cols - 1, col)),
    };
    this.focusNow(pos);
  }


  protected focusNow(pos: WarPivotGridNavPos): void {
    let cell = this.cellAt(pos);
    if (!cell && pos.row >= this.h.headerRowCount()) {
      this.pending = pos;
      this.h.scrollToRow(pos.row - this.h.headerRowCount());
      this.h.requestUpdate();
      return;
    }
    if (!cell) cell = this.cellAt({ row: pos.row, col: Math.min(pos.col, 0) });
    if (!cell) return;
    this.focused = pos;
    const table = this.table();
    if (table) this.refreshOneCellTabbable(table);
    cell.focus({ preventScroll: true });
    this.reveal(cell);
    this.h.emit('cell-focus', {
      row: pos.row,
      col: pos.col,
      headers: this.getCellHeaders(pos.row, pos.col),
    });
  }


  /** Scrolls a cell fully into view below sticky headers. */
  reveal(cell: HTMLElement): void {
    const sc = this.h.shadowRoot?.querySelector<HTMLElement>('.scroller');
    if (!sc) return;
    const v = sc.getBoundingClientRect();
    const c = cell.getBoundingClientRect();
    const head = sc.querySelector('thead')?.getBoundingClientRect().height ?? 0;
    const frozen =
      cell
        .closest('tr')
        ?.querySelector<HTMLElement>('[data-frozen]')
        ?.getBoundingClientRect().width ?? 0;
    const inBody = !!cell.closest('tbody');
    const { dx, dy } = computeScrollDelta(
      { top: c.top, bottom: c.bottom, left: c.left, right: c.right },
      { top: v.top, bottom: v.bottom, left: v.left, right: v.right },
      {
        top: inBody ? head : 0,
        left: cell.hasAttribute('data-frozen') ? 0 : frozen,
      },
    );
    if (dy) sc.scrollTop += dy;
    if (dx) sc.scrollLeft += dx;
  }


  scrollCellIntoView(row: number, col: number): void {
    const cell = this.cellAt({ row, col });
    if (cell) this.reveal(cell);
    else this.focusCell(row, col);
  }


  /* --------------------------- header lookups ------------------------- */

  getCellHeaders(row: number, col: number): WarPivotGridCellHeaders {
    const cell = this.cellAt({ row, col });
    const out: WarPivotGridCellHeaders = { rowHeaders: [], columnHeaders: [] };
    const table = this.table();
    if (!cell || !table) return out;
    const tr = cell.closest('tr');
    for (const th of tr?.querySelectorAll(':scope > [role="rowheader"]') ??
      []) {
      if (th !== cell)
        out.rowHeaders.push((th.textContent ?? '').replace(/\s+/g, ' ').trim());
    }
    const ci = col + 1;
    for (const hr of table.querySelectorAll('thead tr')) {
      for (const th of hr.querySelectorAll<HTMLElement>(
        ':scope > [role="columnheader"]',
      )) {
        const start = Number(th.getAttribute('aria-colindex'));
        const span = Number(th.getAttribute('aria-colspan') ?? '1');
        if (
          start <= ci &&
          ci < start + span &&
          cell.getAttribute('role') === 'gridcell'
        )
          out.columnHeaders.push(
            (th.getAttribute('aria-label') ?? th.textContent ?? '')
              .replace(/\s+/g, ' ')
              .trim(),
          );
      }
    }
    return out;
  }


  getAriaSnapshot(): WarPivotGridAriaSnapshot {
    const t = this.table();
    const idx = [...(t?.querySelectorAll('tbody tr[aria-rowindex]') ?? [])].map(
      (r) => Number(r.getAttribute('aria-rowindex')),
    );
    const num = (n: string): number | null =>
      t?.hasAttribute(n) ? Number(t.getAttribute(n)) : null;
    return {
      role: t?.getAttribute('role') ?? '',
      label: t?.getAttribute('aria-label') ?? null,
      labelledBy: t?.getAttribute('aria-labelledby') ?? null,
      describedBy: t?.getAttribute('aria-describedby') ?? null,
      rowcount: num('aria-rowcount'),
      colcount: num('aria-colcount'),
      busy: t?.getAttribute('aria-busy') === 'true',
      renderedRows: idx.length,
      firstRowIndex: idx.length ? Math.min(...idx) : null,
      lastRowIndex: idx.length ? Math.max(...idx) : null,
    };
  }
}
