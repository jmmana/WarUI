/** The remote data source of the field, loaded when `dataSource` is set. */
import { AsyncSource, type DataSourceFn } from '@warlockcode/warui-core/listbox/async-source';
import type { MultiSelectRequestPhase } from '../ms-async.js';
import { multiSelectMapResponse } from '../ms-async.js';
import { multiSelectQueryAllowed } from '../ms-large.js';
import { multiSelectWithTimeout } from '../ms-safety.js';
import type { MultiSelectHost } from '../multi-select-host.js';

/** Creates the async source of the field and runs its first fetch. */
export function syncNewSource(host: MultiSelectHost): void {
  const user = host.dataSource;
  if (!user) return;
  const note = (phase: MultiSelectRequestPhase, query: string): void => {
    host.emit('request', { phase, query });
    if (host.debugLog) host.requestLog.add({ phase, query, at: Date.now() });
  };
  const wrapped = getWrappedDataSource(host, user, note);
  const source = new AsyncSource<unknown>({
    dataSource: wrapped,
    debounceMs: host.debounce,
    fetchOnFocus: host.fetchOn === 'focus',
  });
  host.source = source;
  host.unsubscribeSource = source.subscribe(() => host.requestUpdate());
  if (host.fetchOn === 'mount') source.input('');
}

/** Wraps the user data source with request logging, timeout and response checks. */
export function getWrappedDataSource(host: MultiSelectHost, user: DataSourceFn<unknown>, note: (phase: MultiSelectRequestPhase, query: string) => void) {
  const wrapped: DataSourceFn<unknown> = (ctx) => {
    const query = (ctx as { query?: string }).query ?? '';
    if (host.offline) return Promise.reject(new Error('offline'));
    if (!multiSelectQueryAllowed(query, host.minQueryLength))
      return Promise.resolve([]);
    note('start', query);
    const aborted = (): boolean =>
      (ctx as { signal?: AbortSignal }).signal?.aborted === true;
    return multiSelectWithTimeout(
      Promise.resolve(user({ ...ctx, params: host.sourceParams })),
      host.requestTimeoutMs,
    ).then(
      (res) => {
        if (aborted()) {
          note('abort', query);
          return [];
        }
        if (host.validateResponse && !host.validateResponse(res)) {
          host.emit('data-warning', {
            warnings: [
              {
                code: 'RESPONSE_REJECTED',
                message: 'validateResponse refused the response',
              },
            ],
          });
          return [];
        }
        const mapped = multiSelectMapResponse(res, host.transformResponse);
        host.serverTotal = mapped.total;
        note('success', query);
        return mapped.items;
      },
      (error: unknown) => {
        note(aborted() ? 'abort' : 'error', query);
        throw error;
      },
    );
  };
  return wrapped;
}
