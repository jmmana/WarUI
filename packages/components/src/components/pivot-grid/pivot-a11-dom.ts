import { devWarn } from '../../base/dev-warn.js';
import {
  a11yBundleFor,
  a11yText,
  cellAccessibleName,
  ariaCounts,
  expandKeyAction,
  hasAccessibleName,
  hierarchyAria,
  isRtlLocale,
  keyName,
  navigate,
  pageRowCount,
  reducedMotion,
  reorderKey,
  resolveGridRole,
  scrollDelta,
  WarPivotGridAnnouncer,
  WarPivotGridFocusMemory,
  WarPivotGridShortcuts,
  type WarPivotGridA11yBundle,
  type WarPivotGridA11yExtended as WarPivotGridA11yOptions,
  type WarPivotGridAriaNode,
  type WarPivotGridAriaRowInput,
  type WarPivotGridAriaSnapshot,
  type WarPivotGridCellHeaders,
  type WarPivotGridNavPos,
} from './pivot-a11.js';

/** What the controller needs from the element. */
export interface WarPivotGridA11yHost {
  readonly shadowRoot: ShadowRoot | null;
  options(): WarPivotGridA11yOptions | undefined;
  label(): string;
  labelledBy(): string | undefined;
  locale(): string | undefined;
  rtl(): boolean;
  rowFieldCount(): number;
  rowFieldNames(): string[];
  rowTree(): WarPivotGridAriaNode | undefined;
  rows(): WarPivotGridAriaRowInput[];
  hasSubtotals(): boolean;
  hasGrandTotal(): boolean;
  loading(): boolean;
  headerRowCount(): number;
  firstRenderedRow(): number;
  emit(name: string, detail: unknown, o?: { cancelable?: boolean }): boolean;
  toggleRow(path: readonly string[], open: boolean): void;
  toggleColumn(path: readonly string[], open: boolean): void;
  scrollToRow(index: number): void;
  shiftColumnMember(key: string, delta: number): boolean;
  requestUpdate(): void;
}

const CELLS = 'th, td';
const LIVE = '[data-a11y-live]';

export class WarPivotGridA11yController {
  readonly memory = new WarPivotGridFocusMemory();
  private focused: WarPivotGridNavPos | undefined;
  private pending: WarPivotGridNavPos | undefined;
  private warned = false;
  private liveEl: HTMLElement | undefined;
  readonly announcer: WarPivotGridAnnouncer;
  private shortcutsCache: WarPivotGridShortcuts | undefined;
  private shortcutSig = '';
  contextMenuEl: HTMLElement | undefined;

  constructor(private readonly h: WarPivotGridA11yHost) {
    this.announcer = new WarPivotGridAnnouncer((a) =>
      this.write(a.message, a.politeness),
    );
  }

  get opts(): WarPivotGridA11yOptions {
    return this.h.options() ?? {};
  }
  get enabled(): boolean {
    return this.h.options() !== undefined;
  }
  get bundle(): WarPivotGridA11yBundle {
    return a11yBundleFor(this.h.locale(), this.opts.a11yStrings);
  }
  t(key: string, p?: Record<string, string | number>): string {
    return a11yText(this.bundle, key, p, this.h.locale() || 'en');
  }
  get rtl(): boolean {
    const d = this.opts.direction ?? 'auto';
    if (d === 'rtl') return true;
    if (d === 'ltr') return false;
    return this.h.rtl() || isRtlLocale(this.h.locale());
  }
  get shortcuts(): WarPivotGridShortcuts {
    const sig = JSON.stringify([
      this.opts.keyboardShortcuts,
      this.opts.enableCharacterShortcuts,
    ]);
    if (!this.shortcutsCache || sig !== this.shortcutSig) {
      this.shortcutSig = sig;
      this.shortcutsCache = new WarPivotGridShortcuts(
        this.opts.keyboardShortcuts,
        this.opts.enableCharacterShortcuts === true,
      );
    }
    return this.shortcutsCache;
  }

  private table(): HTMLTableElement | null {
    return (
      this.h.shadowRoot?.querySelector<HTMLTableElement>(
        'table[role="grid"], table[role="treegrid"]',
      ) ?? null
    );
  }

  summary(rows: number, cols: number): string {
    const tpl = this.opts.announcementTemplates?.recalculated;
    const b = tpl ? { ...this.bundle, recalculated: tpl } : this.bundle;
    return a11yText(b, 'recalculated', { rows, cols }, this.h.locale() || 'en');
  }

  /** Keeps keyboard focus on the same header after a re-render. */
  restoreFocusAfterRender(cell: Element | null): void {
    const pos = cell ? this.posOf(cell) : undefined;
    if (pos) {
      this.pending = pos;
      this.h.requestUpdate();
    }
  }

  /* ---------------------------- live region --------------------------- */

  ensureLive(): HTMLElement | undefined {
    const root = this.h.shadowRoot;
    if (!root) return undefined;
    let el = root.querySelector<HTMLElement>(LIVE);
    if (!el) {
      el = document.createElement('div');
      el.className = 'a11y-live';
      el.setAttribute('data-a11y-live', '');
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      el.setAttribute('aria-atomic', 'true');
      root.append(el);
    }
    this.liveEl = el;
    return el;
  }

  private write(message: string, politeness: 'polite' | 'assertive'): void {
    const el = this.ensureLive();
    if (!el) return;
    el.setAttribute('role', politeness === 'assertive' ? 'alert' : 'status');
    el.setAttribute('aria-live', politeness);
    el.textContent = message;
  }

  announce(
    message: string,
    politeness: 'polite' | 'assertive' = 'polite',
  ): void {
    const o = this.opts;
    this.announcer.enabled = o.announcements !== false;
    this.announcer.debounceMs = o.announceDebounceMs ?? 150;
    this.announcer.progressMs = o.progressThresholdMs ?? 2000;
    this.announcer.before = (a) => {
      const ev = new CustomEvent('war-before-announce', {
        detail: { message: a.message, politeness: a.politeness, cancel: false },
        cancelable: true,
        composed: true,
        bubbles: true,
      });
      const host = this.h.shadowRoot?.host;
      host?.dispatchEvent(ev);
      const d = ev.detail;
      if (ev.defaultPrevented || d.cancel) return false;
      return { message: d.message, politeness: d.politeness };
    };
    this.ensureLive();
    this.announcer.announce(message, politeness);
  }

  /* ------------------------------ apply ------------------------------- */

  apply(): void {
    const table = this.table();
    this.ensureLive();
    if (!table) return;
    const o = this.opts;
    const rows = this.h.rows();
    const role = resolveGridRole(o.ariaRole, this.h.rowFieldCount());
    table.setAttribute('role', role);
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
    const headerRows = this.h.headerRowCount();
    const headCells = table.querySelector('thead tr:first-child');
    const colcount = Number(table.getAttribute('aria-colcount') ?? '0');
    const counts = ariaCounts({
      headerRows,
      bodyRows: rows.length,
      headerColumns: 0,
      dataColumns: colcount,
      unknownRows: this.h.loading() && rows.length === 0,
    });
    table.setAttribute('aria-rowcount', String(counts.rowcount));
    void headCells;
    // Row and column indexes.
    let r = 0;
    for (const tr of table.querySelectorAll<HTMLTableRowElement>('thead tr')) {
      r += 1;
      tr.setAttribute('aria-rowindex', String(r));
      this.indexCells(tr);
    }
    const tree = role === 'treegrid';
    const aria =
      tree && this.h.rowTree()
        ? hierarchyAria(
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
    if (o.ariaRole === 'grid') {
      for (const n of table.querySelectorAll('[aria-expanded]'))
        if (n.tagName === 'TR') n.removeAttribute('aria-expanded');
    }
    const host = this.h.shadowRoot?.host as HTMLElement | undefined;
    if (host) {
      const loc = this.h.locale();
      if (loc && loc !== (host.ownerDocument.documentElement.lang || 'en'))
        host.setAttribute('lang', loc);
      else if (host.getAttribute('lang') && !loc) host.removeAttribute('lang');
      if (o.direction && o.direction !== 'auto')
        host.setAttribute('dir', o.direction);
      if (o.density) host.setAttribute('data-density', o.density);
      else host.removeAttribute('data-density');
      const reduce = reducedMotion(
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
    if (o.headerWrap === 'truncate') {
      for (const th of table.querySelectorAll<HTMLElement>(
        'thead th, tbody th',
      )) {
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

  /** Computed accessible names for value cells, per the configured verbosity. */
  private nameCells(table: HTMLTableElement): void {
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
      const named = cellAccessibleName(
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

  private indexCells(tr: HTMLTableRowElement): void {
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

  private cellAt(pos: WarPivotGridNavPos): HTMLElement | null {
    const table = this.table();
    if (!table) return null;
    const tr = table.querySelector(`tr[aria-rowindex="${pos.row + 1}"]`);
    return (
      tr?.querySelector<HTMLElement>(
        `:scope > [aria-colindex="${pos.col + 1}"]`,
      ) ?? null
    );
  }

  private posOf(cell: Element): WarPivotGridNavPos | undefined {
    const tr = cell.closest('tr');
    const ri = Number(tr?.getAttribute('aria-rowindex'));
    const ci = Number(cell.getAttribute('aria-colindex'));
    if (!ri || !ci) return undefined;
    return { row: ri - 1, col: ci - 1 };
  }

  private refreshOneCellTabbable(table: HTMLTableElement): void {
    if (!this.enabled) return;
    const cells = table.querySelectorAll<HTMLElement>(CELLS);
    for (const c of cells) c.tabIndex = -1;
    const target =
      (this.focused && this.cellAt(this.focused)) || this.firstFocusable(table);
    if (target) target.tabIndex = 0;
  }

  private firstFocusable(table: HTMLTableElement): HTMLElement | null {
    const nav = this.opts.navigableHeaders !== false;
    return (
      (nav
        ? table.querySelector<HTMLElement>('th, td')
        : table.querySelector<HTMLElement>('td[role="gridcell"]')) ??
      table.querySelector<HTMLElement>('th, td')
    );
  }

  /* ------------------------------ dims -------------------------------- */

  private dims(): {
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
      pageRows: pageRowCount(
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

  private focusNow(pos: WarPivotGridNavPos): void {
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
    const { dx, dy } = scrollDelta(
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

  /* ------------------------------ keyboard ----------------------------- */

  /** Returns true when the key was handled. */
  onKey(e: KeyboardEvent): boolean {
    if (!this.enabled) return false;
    const target = (e.composedPath()[0] ?? e.target) as HTMLElement | undefined;
    const cell = target?.closest?.<HTMLElement>('th, td');
    if (!cell || !this.table()?.contains(cell)) return false;
    if (
      (e.target as HTMLElement | null)?.closest?.(
        'button, input, select, [role="separator"]',
      ) &&
      e.key !== 'ArrowDown' &&
      e.key !== 'ArrowUp'
    )
      if (!['Home', 'End'].includes(e.key)) return false;
    const pos = this.posOf(cell);
    if (!pos) return false;
    const name = keyName(e);
    const act = this.shortcuts.actionFor(name);
    if (act === 'contextMenu' || act === 'contextMenuKey') {
      e.preventDefault();
      this.openContextMenu(cell);
      return true;
    }
    if (act === 'help') {
      e.preventDefault();
      this.h.emit('shortcut-triggered', { action: act, key: name });
      return true;
    }
    if (
      cell.getAttribute('role') === 'columnheader' &&
      cell.hasAttribute('aria-expanded')
    ) {
      const open = cell.getAttribute('aria-expanded') === 'true';
      const fwd = this.rtl ? 'ArrowLeft' : 'ArrowRight';
      const back = this.rtl ? 'ArrowRight' : 'ArrowLeft';
      const toggle = cell.querySelector<HTMLElement>('button.toggle');
      if (
        toggle &&
        (e.key === 'Enter' ||
          (e.key === fwd && !open) ||
          (e.key === back && open))
      ) {
        e.preventDefault();
        toggle.click();
        const p = this.posOf(cell);
        if (p) this.pending = p;
        this.announce(this.t(open ? 'collapsed' : 'expanded'));
        return true;
      }
    }
    if (
      cell.getAttribute('role') === 'columnheader' &&
      cell.hasAttribute('data-value-id') &&
      !cell.hasAttribute('aria-expanded') &&
      ((this.opts.sortTriggerKey ?? 'Enter') === 'Enter'
        ? e.key === 'Enter' && !e.ctrlKey
        : e.key === 'Enter' && e.ctrlKey)
    ) {
      e.preventDefault();
      cell.click();
      return true;
    }
    const rk = reorderKey(
      e.key,
      this.opts.reorderModifier ?? 'Alt',
      e,
      this.rtl,
    );
    const colKey = cell.dataset.columnKey;
    if (
      rk &&
      colKey &&
      cell.getAttribute('role') === 'columnheader' &&
      (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
    ) {
      e.preventDefault();
      const ok = this.h.shiftColumnMember(colKey, rk === 'left' ? -1 : 1);
      if (ok) {
        const p = this.posOf(cell);
        if (p) this.pending = p;
      }
      return true;
    }
    const isRowHead = cell.getAttribute('role') === 'rowheader';
    const tr = cell.closest('tr') as HTMLElement | null;
    if (
      isRowHead &&
      tr?.dataset.li !== undefined &&
      this.expandKey(e, tr, cell)
    )
      return true;
    const dims = { ...this.dims(), rtl: this.rtl };
    const next = navigate(e.key, pos, dims, {
      ctrl: e.ctrlKey,
      meta: e.metaKey,
    });
    if (!next) return false;
    e.preventDefault();
    const vertical =
      e.key === 'ArrowUp' ||
      e.key === 'ArrowDown' ||
      e.key === 'PageUp' ||
      e.key === 'PageDown';
    if (vertical) next.col = Math.max(next.col, this.memory.homeColumn);
    else this.memory.setColumn(next.col);
    this.memory.remember(next, vertical);
    this.focusNow(next);
    return true;
  }

  private expandKey(
    e: KeyboardEvent,
    tr: HTMLElement,
    cell: HTMLElement,
  ): boolean {
    const li = Number(tr.dataset.li);
    const row = this.h.rows()[li];
    if (!row || row.kind === 'grand') return false;
    const expandable = row.node.children.length > 0 && row.kind === 'leaf';
    const parent = row.node.path.length > 1;
    const act = expandKeyAction(
      e.key,
      { expandable, expanded: row.expanded, hasParent: parent },
      this.opts.expandOnKeys ?? 'apg',
      this.rtl,
    );
    if (!act) return false;
    e.preventDefault();
    const path = row.node.path;
    if (act.type === 'toggle') this.h.toggleRow(path, !row.expanded);
    else if (act.type === 'expand') this.h.toggleRow(path, true);
    else if (act.type === 'collapse') this.h.toggleRow(path, false);
    else if (act.type === 'expandSiblings') {
      const rows = this.h.rows();
      for (const r of rows)
        if (
          r.kind === 'leaf' &&
          r.node.path.length === path.length &&
          r.node.children.length &&
          r.node.path.slice(0, -1).join('/') === path.slice(0, -1).join('/')
        )
          this.h.toggleRow(r.node.path, true);
    } else if (act.type === 'focusFirstChild') {
      const pos = this.posOf(cell);
      if (pos) this.focusNow({ row: pos.row + 1, col: pos.col });
    } else if (act.type === 'focusParent') {
      const rows = this.h.rows();
      const parentPath = path.slice(0, -1).join('\u0001');
      const pi = rows.findIndex(
        (r) => r.kind === 'leaf' && r.node.path.join('\u0001') === parentPath,
      );
      const pos = this.posOf(cell);
      if (pi >= 0 && pos)
        this.focusNow({
          row: pi + this.h.headerRowCount(),
          col: Math.max(0, pos.col - 0),
        });
    }
    if (
      act.type === 'toggle' ||
      act.type === 'expand' ||
      act.type === 'collapse' ||
      act.type === 'expandSiblings'
    ) {
      const pos = this.posOf(cell);
      if (pos) this.pending = pos;
      this.announce(
        this.t(
          act.type === 'collapse' || (act.type === 'toggle' && row.expanded)
            ? 'collapsed'
            : 'expanded',
        ),
      );
    }
    return true;
  }

  /* --------------------------- context menu --------------------------- */

  openContextMenu(
    cell: HTMLElement,
    items: { id: string; label: string; run: () => void }[] = [],
  ): HTMLElement | undefined {
    this.closeContextMenu();
    const root = this.h.shadowRoot;
    if (!root) return undefined;
    const menu = document.createElement('ul');
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', this.t('contextMenu'));
    menu.className = 'a11y-menu';
    const list = items.length
      ? items
      : [{ id: 'close', label: this.t('contextMenu'), run: () => undefined }];
    for (const it of list) {
      const li = document.createElement('li');
      li.setAttribute('role', 'none');
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'menuitem');
      b.textContent = it.label;
      b.tabIndex = -1;
      b.addEventListener('click', () => {
        it.run();
        this.closeContextMenu(cell);
      });
      li.append(b);
      menu.append(li);
    }
    menu.addEventListener('keydown', (e) => {
      const btns = [...menu.querySelectorAll<HTMLButtonElement>('button')];
      const i = btns.indexOf(e.target as HTMLButtonElement);
      if (e.key === 'ArrowDown') btns[(i + 1) % btns.length]?.focus();
      else if (e.key === 'ArrowUp')
        btns[(i - 1 + btns.length) % btns.length]?.focus();
      else if (e.key === 'Home') btns[0]?.focus();
      else if (e.key === 'End') btns[btns.length - 1]?.focus();
      else if (e.key === 'Escape') this.closeContextMenu(cell);
      else if (e.key.length === 1) {
        const m = btns.find((b) =>
          (b.textContent ?? '').toLowerCase().startsWith(e.key.toLowerCase()),
        );
        m?.focus();
      } else return;
      e.preventDefault();
      e.stopPropagation();
    });
    root.append(menu);
    this.contextMenuEl = menu;
    menu.querySelector<HTMLButtonElement>('button')?.focus();
    return menu;
  }

  /** Opens the built-in context menu for a logical cell; the API methods mirror every item. */
  openMenuAt(row: number, col: number): boolean {
    const cell = this.cellAt({ row, col });
    if (!cell) return false;
    const tr = cell.closest('tr');
    const li = tr?.dataset.li === undefined ? -1 : Number(tr.dataset.li);
    const node = li >= 0 ? this.h.rows()[li] : undefined;
    const items: { id: string; label: string; run: () => void }[] = [];
    if (node && node.node.children.length > 0 && node.kind === 'leaf')
      items.push({
        id: 'toggle',
        label: this.t(node.expanded ? 'collapsed' : 'expanded'),
        run: () => this.h.toggleRow(node.node.path, !node.expanded),
      });
    items.push({
      id: 'close',
      label: this.t('contextMenu'),
      run: () => undefined,
    });
    this.h.emit('shortcut-triggered', { action: 'contextMenu', row, col });
    return !!this.openContextMenu(cell, items);
  }

  closeContextMenu(returnTo?: HTMLElement): void {
    this.contextMenuEl?.remove();
    this.contextMenuEl = undefined;
    returnTo?.focus({ preventScroll: true });
  }

  dispose(): void {
    this.announcer.dispose();
    this.closeContextMenu();
  }
}
