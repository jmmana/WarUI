import type { WarPivotGridResult } from './pivot-engine.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import { pathOfKey } from './pivot-view.js';

/** Executes post for WarPivotGrid. */
export function handlePost(host: PivotGridHost, result: WarPivotGridResult): WarPivotGridResult {
  if (host.serverMode()) return result;
  const model = host.filterModel;
  const reverted = model.validatePaths(result);
  let out = model.sortResult(result, host.firstIndexer(), (field, error) =>
    host.emit('sort-error', { field, error: String(error) }),
  );
  if (host.totalsMode === 'all' && host.filterModel.activeFields().length) {
    const full = model.unfiltered();
    const cells = { ...out.cells };
    const rowDepth = host.rows.length;
    const colDepth = host.columns.length;
    const marked: string[] = [];
    for (const k of Object.keys(cells)) {
      const [r, c] = k.split('\u0001') as [string, string];
      const rl = pathOfKey(r).length;
      const cl = pathOfKey(c).length;
      if ((rl < rowDepth || cl < colDepth) && full.cells[k]) {
        cells[k] = full.cells[k];
        marked.push(k);
      }
    }
    out = { ...out, cells, allTotals: marked };
  }
  if (reverted.length) queueMicrotask(() => model.notifyReverted(reverted));
  return out;
}

/** Executes scheduleQuery for WarPivotGrid. */
export function handleScheduleQuery(host: PivotGridHost): void {
  clearTimeout(host.queryTimer);
  host.queryTimer = setTimeout(
    () => void host.runQuery(),
    host.requestDebounceMs,
  );
}

/** Executes retryRequest for WarPivotGrid. */
export function handleRetryRequest(host: PivotGridHost): void {
  void host.runQuery();
}

/** Executes runQuery for WarPivotGrid. */
export async function handleRunQuery(host: PivotGridHost): Promise<void> {
  const source = host.dataSource;
  if (!source?.query) return;
  host.queryAbort?.abort();
  const abort = new AbortController();
  host.queryAbort = abort;
  host.loading = true;
  host.requestError = undefined;
  host.emit('loading-state-change', { loading: true });
  try {
    const records = await source.query(
      {
        version: 1,
        filters: host.filterModel.filterState(),
        sorts: host.filterModel.sortState(),
        rows: host.rows,
        columns: host.columns,
      },
      { signal: abort.signal },
    );
    if (abort.signal.aborted) return;
    host.lastData = records;
    host.serverRecords = records;
    host.bind(records);
  } catch (error) {
    if (abort.signal.aborted) return;
    host.requestError =
      error instanceof Error ? error.message : String(error);
    host.emit('request-error', { error: host.requestError });
  } finally {
    if (host.queryAbort === abort) {
      host.loading = false;
      host.emit('loading-state-change', { loading: false });
    }
  }
}

/** Executes serverMode for WarPivotGrid. */
export function handleServerMode(host: PivotGridHost): boolean {
  return (
    host.dataSource?.mode === 'server' &&
    typeof host.dataSource.query === 'function'
  );
}
