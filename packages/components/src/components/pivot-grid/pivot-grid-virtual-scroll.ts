import { getMemberPathKey } from './pivot-engine.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import type { Col, RowItem } from './pivot-grid-row-columns.js';
import { HeightIndex, windowFor } from './pivot-perf.js';

/** Executes visibleRowCount for WarPivotGrid. */
export function handleVisibleRowCount(host: PivotGridHost): number {
  return Math.max(
    1,
    Math.floor(
      host.viewportPx() /
        (host.rowHeightMode === 'fixed'
          ? host.rowHeight
          : host.estimatedRowHeight),
    ),
  );
}

/** Executes handleVirtualKey for WarPivotGrid. */
export function handleVirtualKey(host: PivotGridHost, e: KeyboardEvent): boolean {
  if ((host.selection?.mode ?? 'none') === 'none') return false;
  const cur = host.active ?? { r: 0, c: 0 };
  const total = host.hIndex.count;
  const page = host.visibleRowCount();
  const cols = Math.max(
    1,
    host.drawn[cur.r]?.length ?? host.lastWin.c.last + 1,
  );
  let next: { r: number; c: number } | undefined;
  if (e.key === 'PageDown') next = { r: cur.r + page, c: cur.c };
  else if (e.key === 'PageUp') next = { r: cur.r - page, c: cur.c };
  else if (e.key === 'End' && (e.ctrlKey || e.metaKey))
    next = { r: total - 1, c: cols - 1 };
  else if (e.key === 'Home' && (e.ctrlKey || e.metaKey))
    next = { r: 0, c: 0 };
  else if (e.key === 'ArrowDown') next = { r: cur.r + 1, c: cur.c };
  else if (e.key === 'ArrowUp') next = { r: cur.r - 1, c: cur.c };
  if (!next) return false;
  e.preventDefault();
  host.focusCell(next.r, next.c);
  return true;
}

/** Executes getRenderedRowRange for WarPivotGrid. */
export function getRenderedRowRange(host: PivotGridHost): { first: number; last: number } {
  const rows = [
    ...(host.shadowRoot?.querySelectorAll('tbody tr[data-li]') ?? []),
  ].map((tr) => host.liOf(tr));
  return rows.length
    ? { first: Math.min(...rows), last: Math.max(...rows) }
    : { first: 0, last: -1 };
}

/** Executes getRenderedColumnRange for WarPivotGrid. */
export function getRenderedColumnRange(host: PivotGridHost): { first: number; last: number } {
  return { ...host.lastWin.c };
}

/** Executes scrollToRow for WarPivotGrid. */
export function handleScrollToRow(host: PivotGridHost, n: number): void {
  const sc = host.shadowRoot?.querySelector<HTMLElement>('.scroller');
  const top = host.hIndex.offset(n);
  const vp = host.viewportPx();
  const cur = host.scrollTopV;
  const next =
    top < cur
      ? top
      : top + host.hIndex.height(n) > cur + vp
        ? top + host.hIndex.height(n) - vp
        : cur;
  host.scrollTopV = next;
  if (sc) sc.scrollTop = next;
  host.requestUpdate();
}

/** Executes scrollToColumn for WarPivotGrid. */
export function handleScrollToColumn(host: PivotGridHost, index: number): void {
  const left = host.colIndex.offset(index);
  host.scrollLeftV = left;
  const sc = host.shadowRoot?.querySelector<HTMLElement>('.scroller');
  if (sc) sc.scrollLeft = left;
  host.requestUpdate();
}

/** Executes getRowOffset for WarPivotGrid. */
export function getRowOffset(host: PivotGridHost, i: number): number {
  return host.hIndex.offset(i);
}

/** Executes getColumnOffset for WarPivotGrid. */
export function getColumnOffset(host: PivotGridHost, i: number): number {
  return host.colIndex.offset(i);
}

/** Executes getTotalScrollHeight for WarPivotGrid. */
export function getTotalScrollHeight(host: PivotGridHost): number {
  return host.hIndex.total;
}

/** Executes resetRowHeights for WarPivotGrid. */
export function handleResetRowHeights(host: PivotGridHost): void {
  host.measuredRows.clear();
  host.requestUpdate();
}

/** Executes measureRows for WarPivotGrid. */
export function measureRows(host: PivotGridHost): void {
  if (host.rowHeightMode !== 'measured' || !host.rowVirtualization) return;
  let changed = false;
  for (const tr of host.shadowRoot?.querySelectorAll('tbody tr[data-li]') ??
    []) {
    const li = host.liOf(tr);
    const key = host.rowKeys[li];
    if (key === undefined || host.measuredRows.has(key)) continue;
    const h = tr.getBoundingClientRect().height;
    if (h > 0) {
      host.measuredRows.set(key, h);
      host.measuredPending.add(li);
      changed = true;
    }
  }
  if (!changed) return;
  clearTimeout(host.measuredTimer);
  host.measuredTimer = setTimeout(() => {
    host.emit('row-heights-measured', { rows: [...host.measuredPending] });
    host.measuredPending.clear();
  }, 0);
  host.requestUpdate();
}

/** Executes paintVirtual for WarPivotGrid. */
export function handlePaintVirtual(host: PivotGridHost): void {
  const root = host.shadowRoot;
  if (!root) return;
  for (const td of root.querySelectorAll<HTMLElement>('tr.vspacer td'))
    td.style.setProperty(
      'block-size',
      `${td.parentElement?.dataset['px'] ?? 0}px`,
    );
  const table = root.querySelector<HTMLElement>('table[data-virtual]');
  if (table) {
    table.style.setProperty(
      'margin-inline-start',
      `${host.lastWin.leftPx}px`,
    );
    table.style.setProperty('min-block-size', '0');
  }
  if (!host.rowVirtualization && !host.columnVirtualization) return;
  const w = host.lastWin;
  const sig = `${w.r.first}:${w.r.last}:${w.c.first}:${w.c.last}`;
  if (sig === host.viewportSig) return;
  host.viewportSig = sig;
  host.emit('viewport-change', {
    firstRow: w.r.first,
    lastRow: w.r.last,
    firstColumn: w.c.first,
    lastColumn: w.c.last,
    scrollTop: host.scrollTopV,
  });
  host.perfMark('viewport', 0);
}

/** Executes viewportPx for WarPivotGrid. */
export function handleViewportPx(host: PivotGridHost): number {
  const sc = host.shadowRoot?.querySelector('.scroller');
  return host.viewportHeight || sc?.clientHeight || 400;
}

/** Executes liOf for WarPivotGrid. */
export function handleLiOf(host: PivotGridHost, tr: Element): number {
  const v = (tr as HTMLElement).dataset['li'];
  if (v !== undefined) return Number(v);
  return [...(host.shadowRoot?.querySelectorAll('tbody tr') ?? [])].indexOf(
    tr,
  );
}

/** Executes windows for WarPivotGrid. */
export function handleWindows(host: PivotGridHost, rows: readonly RowItem[], cols: readonly Col[]) {
  const full = {
    r: { first: 0, last: rows.length - 1 },
    c: { first: 0, last: cols.length - 1 },
    topPx: 0,
    bottomPx: 0,
    leftPx: 0,
    rightPx: 0,
  };
  host.rowKeys = rows.map((r) => `${getMemberPathKey(r.node.path)}\u0001${r.vi}`);
  host.hIndex = new HeightIndex(
    rows.length,
    host.rowHeightMode === 'fixed' ? host.rowHeight : host.estimatedRowHeight,
    host.rowHeightMode === 'callback' ? host.getRowHeight : undefined,
    (i) => host.rowKeys[i] ?? String(i),
    host.measuredRows,
  );
  if (host.rowVirtualization) {
    const vp = host.viewportPx();
    const lead = host.adaptiveBuffer ? host.rowBuffer * 2 : 0;
    full.r = windowFor(
      host.hIndex,
      host.scrollTopV,
      vp,
      host.rowBuffer,
      lead,
      host.adaptiveBuffer ? host.scrollDir : 0,
    );
    full.topPx = host.hIndex.offset(full.r.first);
    full.bottomPx = Math.max(
      0,
      host.hIndex.total - host.hIndex.offset(full.r.last + 1),
    );
  }
  if (host.columnVirtualization) {
    const w = (i: number) =>
      host.columnWidthCallback?.(i) ?? host.columnWidth;
    const ci = new HeightIndex(cols.length, host.columnWidth, w);
    const vw =
      host.viewportWidth ||
      host.shadowRoot?.querySelector('.scroller')?.clientWidth ||
      800;
    full.c = windowFor(ci, host.scrollLeftV, vw, host.columnBuffer);
    full.leftPx = ci.offset(full.c.first);
    full.rightPx = Math.max(0, ci.total - ci.offset(full.c.last + 1));
    host.colIndex = ci;
  }
  return full;
}

/** Executes onScrollV for WarPivotGrid. */
export function handleScrollV(host: PivotGridHost, e: Event): void {
  if (!host.rowVirtualization && !host.columnVirtualization) return;
  const sc = e.currentTarget as HTMLElement;
  const now = Date.now();
  const speed =
    (Math.abs(sc.scrollTop - host.lastScrollTop) /
      Math.max(1, now - host.lastScrollAt)) *
    1000;
  host.scrollDir =
    sc.scrollTop > host.scrollTopV
      ? 1
      : sc.scrollTop < host.scrollTopV
        ? -1
        : host.scrollDir;
  host.lastScrollTop = sc.scrollTop;
  host.lastScrollAt = now;
  host.scrollTopV = sc.scrollTop;
  host.scrollLeftV = sc.scrollLeft;
  host.fast =
    host.deferRenderOnFastScroll && speed > host.fastScrollThreshold;
  clearTimeout(host.dirTimer);
  host.dirTimer = setTimeout(() => {
    host.scrollDir = 0;
    if (host.fast) host.fast = false;
    host.requestUpdate();
    host.emit('scroll-idle', {});
  }, 150);
  host.requestUpdate();
}
