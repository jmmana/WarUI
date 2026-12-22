import { nothing } from 'lit';
import type { TemplateResult } from 'lit';
import { formatCellText } from './pivot-aggregators.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridCellTarget, WarPivotGridDrillState, WarPivotGridRecordQuery } from './pivot-interact.js';
import type { WarPivotGridRecord } from './pivot-schema.js';

/** Executes drillRows for WarPivotGrid. */
export function handleDrillRows(host: PivotGridHost, st: WarPivotGridDrillState): WarPivotGridRecord[] {
  const o = host.drillThroughOptions;
  let rows = st.records;
  if (!o?.serverSide) {
    const cols = host.drillColumns(st);
    if (st.search) {
      const q = st.search.toLowerCase();
      rows = rows.filter((r) =>
        cols.some((c) => formatCellText(r[c.field]).toLowerCase().includes(q)),
      );
    }
    if (st.sort) {
      const { field, direction } = st.sort;
      rows = [...rows].sort((a, b) => {
        const x = a[field];
        const y = b[field];
        const c =
          typeof x === 'number' && typeof y === 'number'
            ? x - y
            : formatCellText(x).localeCompare(formatCellText(y), host.locale);
        return direction === 'desc' ? -c : c;
      });
    }
  }
  return rows;
}

/** Executes exportDrillThroughCsv for WarPivotGrid. */
export function formatExportDrillThroughCsv(host: PivotGridHost): string {
  const st = host.drill;
  if (!st) return '';
  const cols = host.drillColumns(st);
  const q = (v: string) =>
    /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
  const body = [
    cols.map((c) => q(c.header)).join(','),
    ...host.drillRows(st).map((r) =>
      cols
        .map((c) =>
          q(c.formatter ? c.formatter(r[c.field], r) : formatCellText(r[c.field])),
        )
        .join(','),
    ),
  ].join('\n');
  const csv = (host.drillThroughOptions?.csvBom ? '﻿' : '') + body;
  host.emit('drill-through-export', {
    csv,
    columns: cols.map((c) => c.field),
    count: host.drillRows(st).length,
  });
  return csv;
}

/** Executes drillTitle for WarPivotGrid. */
export function handleDrillTitle(host: PivotGridHost, st: WarPivotGridDrillState): string {
  const path =
    [...st.target.rowPath, ...st.target.colPath].join(' / ') || 'Grand total';
  const tpl = host.drillThroughOptions?.dialog?.title;
  const measure = st.target.measure ?? '';
  if (tpl && host.drillThroughOptions?.display === 'dialog')
    return tpl
      .replace('{path}', path)
      .replace('{measure}', measure)
      .replace('{count}', String(st.total));
  return `${path}: ${measure}, ${st.total} records`;
}

/** Executes renderDrill for WarPivotGrid. */
export function renderDrill(host: PivotGridHost): TemplateResult | typeof nothing {
  const st = host.drill;
  if (!st || !host.drillThroughOptions) return nothing;
  return host.renderFeature(
    'drillThrough',
    st,
    host.drillColumns(st),
    host.drillRows(st),
    host.drillTitle(st),
    () => void host.loadDrill(st, (host.drillAbort = new AbortController())),
  ) as TemplateResult | typeof nothing;
}

/** Executes getCellRecordQuery for WarPivotGrid. */
export function getCellRecordQuery(host: PivotGridHost, target: WarPivotGridCellTarget): WarPivotGridRecordQuery {
  return {
    rowPath: [...target.rowPath],
    colPath: [...target.colPath],
    measure: target.measure,
    filters: JSON.parse(JSON.stringify(host.getFilterState())) as Record<
      string,
      unknown
    >,
  };
}

/** Executes drillAllowed for WarPivotGrid. */
export function handleDrillAllowed(host: PivotGridHost, t: WarPivotGridCellTarget): boolean {
  const o = host.drillThroughOptions;
  if (!o?.enabled || (t.area !== 'data' && t.area !== 'total')) return false;
  if (t.kind === 'subtotal') return o.allowOnTotals !== false;
  if (t.kind === 'grandTotal')
    return o.allowOnTotals !== false && o.allowOnGrandTotal !== false;
  return true;
}

/** Executes drillThrough for WarPivotGrid. */
export async function handleDrillThrough(host: PivotGridHost, target?: WarPivotGridCellTarget): Promise<void> {
  const t = target ?? host.getActiveCell();
  const o = host.drillThroughOptions;
  if (!t || !o || !host.drillAllowed(t)) return;
  const detail = { target: t, query: host.getCellRecordQuery(t) };
  if (!host.emit('drill-through-opening', detail, { cancelable: true }))
    return;
  host.drillAbort?.abort();
  const abort = new AbortController();
  host.drillAbort = abort;
  const st: WarPivotGridDrillState = {
    target: t,
    query: detail.query,
    records: [],
    total: 0,
    loading: !!o.dataProvider,
    search: '',
    page: 0,
    sort: o.defaultSort,
    opener: host.activeInside(),
  };
  host.drill = st;
  if (o.dataProvider) await host.loadDrill(st, abort);
  else {
    const all = host.getCellRecords(t.rowPath, t.colPath);
    st.records = o.maxRecords ? all.slice(0, o.maxRecords) : all;
    st.total = all.length;
  }
  host.drillFocus = true;
  host.requestUpdate();
  host.emit('drill-through-opened', { target: t, count: st.total });
}

/** Requests one drill-through page, rejecting when the request aborts. */
function loadDrillPage(
  o: NonNullable<PivotGridHost['drillThroughOptions']>,
  st: WarPivotGridDrillState,
  abort: AbortController,
) {
  const pageSize = o.pageSize ?? 50;
  return Promise.race([
    o.dataProvider!({
      query: st.query,
      skip: st.page * pageSize,
      take: pageSize,
      ...(st.sort ? { sort: st.sort } : {}),
      ...(st.search ? { search: st.search } : {}),
      signal: abort.signal,
    }),
    new Promise<never>((_r, rej) =>
      abort.signal.addEventListener('abort', () =>
        rej(
          abort.signal.reason instanceof Error
            ? abort.signal.reason
            : new Error('aborted'),
        ),
      ),
    ),
  ]);
}

/** Executes loadDrill for WarPivotGrid. */
export async function loadDrill(host: PivotGridHost, st: WarPivotGridDrillState, abort: AbortController,): Promise<void> {
  const o = host.drillThroughOptions;
  if (!o?.dataProvider) return;
  st.loading = true;
  delete st.error;
  host.requestUpdate();
  const timeout = o.requestTimeoutMs
    ? setTimeout(() => abort.abort(new Error('timeout')), o.requestTimeoutMs)
    : undefined;
  try {
    const res = await loadDrillPage(o, st, abort);
    if (abort.signal.aborted || host.drillAbort !== abort) return;
    st.records = res.records;
    st.total = res.total;
    st.loading = false;
    host.emit('drill-through-loaded', {
      count: res.records.length,
      total: res.total,
    });
  } catch (error) {
    if (host.drillAbort !== abort) return;
    st.loading = false;
    const timedOut = (error as Error).message === 'timeout';
    st.error = timedOut
      ? 'The request timed out.'
      : String((error as Error).message ?? error);
    host.emit('drill-through-error', {
      reason: timedOut ? 'timeout' : 'error',
      message: st.error,
    });
  } finally {
    clearTimeout(timeout);
    host.requestUpdate();
  }
}

/** Executes closeDrillThrough for WarPivotGrid. */
export function closeDrillThrough(host: PivotGridHost): void {
  const opener = host.drill?.opener;
  host.drillAbort?.abort();
  host.drillAbort = undefined;
  if (!host.drill) return;
  host.drill = undefined;
  host.requestUpdate();
  host.emit('drill-through-closed', {});
  void host.updateComplete.then(() =>
    (opener as HTMLElement | null)?.focus?.(),
  );
}

/** Executes drillColumns for WarPivotGrid. */
export function handleDrillColumns(host: PivotGridHost, st: WarPivotGridDrillState): { field: string; header: string; formatter?: (v: unknown, r: WarPivotGridRecord) => string; }[] {
  const cols = host.drillThroughOptions?.columns;
  if (cols?.length)
    return cols.map((c) => ({
      field: c.field,
      header: c.header ?? c.field,
      ...(c.formatter ? { formatter: c.formatter } : {}),
    }));
  const first = st.records[0] ?? host.getDataSource()[0] ?? {};
  return Object.keys(first).map((f) => ({ field: f, header: f }));
}
