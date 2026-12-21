import type { WarPivotGridA11yHost } from './pivot-a11-base-state.js';
import { resolveGridRole, hasAccessibleName, getAriaCounts, getHierarchyAria, type WarPivotGridAriaNode, isReducedMotion } from './pivot-a11.js';
import { devWarn } from '../../base/dev-warn.js';
import { PivotA11yCellsBase } from './pivot-a11-base-cells.js';


/** ARIA attributes the controller applies to the table. */
export class PivotA11yAriaBase extends PivotA11yCellsBase {
  /* ------------------------------ apply ------------------------------- */

  apply(): void {
    const table = this.table();
    this.ensureLive();
    if (!table) return;
    const o = this.opts;
    const rows = this.h.rows();
    const role = resolveGridRole(o.ariaRole, this.h.rowFieldCount());
    table.setAttribute('role', role);
    this.applyNaming(table);
    this.applyCounts(table, rows.length);
    this.applyRowIndexes(table, rows, role === 'treegrid');
    if (o.ariaRole === 'grid') {
      for (const n of table.querySelectorAll('[aria-expanded]'))
        if (n.tagName === 'TR') n.removeAttribute('aria-expanded');
    }
    this.applyHostAttributes();
    this.applyHeaderTruncation(table);
    for (const l of table.querySelectorAll<HTMLElement>('th .label')) {
      if (o.bidiIsolation) l.setAttribute('dir', 'auto');
    }
    this.nameCells(table);
    this.refreshOneCellTabbable(table);
    if (this.pending) {
      const p = this.pending;
      this.pending = undefined;
      this.focusNow(p);
    }
  }


  /** Accessible name and description of the table, warning when there is none. */
  protected applyNaming(table: HTMLElement) {
    const o = this.opts;
    if (o.ariaLabel) {
      table.setAttribute('aria-label', o.ariaLabel);
      table.removeAttribute('aria-labelledby');
    }
    if (o.ariaLabelledBy) {
      table.setAttribute('aria-labelledby', o.ariaLabelledBy);
      table.removeAttribute('aria-label');
    }
    if (o.ariaDescribedBy)
      table.setAttribute('aria-describedby', o.ariaDescribedBy);
    else table.removeAttribute('aria-describedby');
    if (
      !this.warned &&
      !hasAccessibleName({
        ariaLabel: o.ariaLabel,
        ariaLabelledBy: o.ariaLabelledBy ?? this.h.labelledBy(),
        label: this.h.label(),
      })
    ) {
      this.warned = true;
      devWarn(
        'war-pivot-grid',
        'provide ariaLabel or ariaLabelledBy so the grid has an accessible name.',
      );
    }
  }


  /** Row count of the table. */
  protected applyCounts(table: HTMLElement, bodyRows: number) {
    const counts = getAriaCounts({
      headerRows: this.h.headerRowCount(),
      bodyRows,
      headerColumns: 0,
      dataColumns: Number(table.getAttribute('aria-colcount') ?? '0'),
      unknownRows: this.h.loading() && bodyRows === 0,
    });
    table.setAttribute('aria-rowcount', String(counts.rowcount));
  }


  /** Row and column indexes, and the tree attributes of body rows. */
  protected applyRowIndexes(
    table: HTMLElement,
    rows: ReturnType<WarPivotGridA11yHost['rows']>,
    tree: boolean,
  ) {
    const headerRows = this.h.headerRowCount();
    let r = 0;
    for (const tr of table.querySelectorAll<HTMLTableRowElement>('thead tr')) {
      r += 1;
      tr.setAttribute('aria-rowindex', String(r));
      this.indexCells(tr);
    }
    const aria =
      tree && this.h.rowTree()
        ? getHierarchyAria(
            this.h.rowTree() as WarPivotGridAriaNode,
            rows,
            this.h.hasSubtotals(),
            this.h.hasGrandTotal(),
          )
        : [];
    for (const tr of table.querySelectorAll<HTMLTableRowElement>(
      'tbody tr[data-li]',
    )) {
      const li = Number(tr.dataset.li);
      tr.setAttribute('aria-rowindex', String(li + headerRows + 1));
      this.indexCells(tr);
      const a = aria[li];
      for (const n of [
        'aria-level',
        'aria-setsize',
        'aria-posinset',
        'aria-expanded',
        'aria-busy',
      ])
        tr.removeAttribute(n);
      if (tree && a) {
        tr.setAttribute('aria-level', String(a.level));
        tr.setAttribute('aria-setsize', String(a.setsize));
        tr.setAttribute('aria-posinset', String(a.posinset));
        if (a.expanded !== undefined)
          tr.setAttribute('aria-expanded', String(a.expanded));
        if (a.busy) tr.setAttribute('aria-busy', 'true');
      }
    }
  }


  /** Language, direction, density and motion attributes of the host element. */
  protected applyHostAttributes() {
    const o = this.opts;
    const host = this.h.shadowRoot?.host as HTMLElement | undefined;
    if (!host) return;
    const loc = this.h.locale();
    if (loc && loc !== (host.ownerDocument.documentElement.lang || 'en'))
      host.setAttribute('lang', loc);
    else if (host.getAttribute('lang') && !loc) host.removeAttribute('lang');
    if (o.direction && o.direction !== 'auto')
      host.setAttribute('dir', o.direction);
    if (o.density) host.setAttribute('data-density', o.density);
    else host.removeAttribute('data-density');
    const reduce = isReducedMotion(
      o.animations,
      host.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches ?? false,
    );
    host.toggleAttribute('data-reduced-motion', reduce);
    host.toggleAttribute('data-focus-always', o.focusRingMode === 'always');
    host.toggleAttribute(
      'data-preserve-colors',
      o.forcedColorsAdjust === 'preserve-data-colors',
    );
  }


  /** Gives truncated headers their full text as name and title. */
  protected applyHeaderTruncation(table: HTMLElement) {
    if (this.opts.headerWrap !== 'truncate') return;
    for (const th of table.querySelectorAll<HTMLElement>('thead th, tbody th')) {
      const full = (th.textContent ?? '')
        .replace(/\s+/g, ' ')
        .replace(/^[+\u2212]\s*/, '')
        .trim();
      if (full && !th.hasAttribute('aria-label')) {
        th.setAttribute('aria-label', full);
        th.setAttribute('title', full);
      }
    }
  }
}
