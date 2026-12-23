/** Runs work that needs the remote code, and reports when it cannot load. */
import type { DataViewHost } from './data-view-host.js';
import type { WarDataViewQuery, WarDataViewError } from './types.js';
import {
  remoteModule,
  remoteLoaded,
  fail,
} from './data-view-remote-mutations.js';

/** Runs a public remote call; a failed load is reported as a query error. */
export function handleRemoteCall(
  host: DataViewHost,
  run: (module: typeof import('./features/remote.js')) => Promise<void>,
): Promise<void> {
  const loaded = remoteLoaded(host);
  if (loaded) return run(loaded);
  return remoteModule(host).then(
    (module: typeof import('./features/remote.js') | undefined) =>
      module
        ? run(module)
        : host.onQueryError?.(new Error('no remote')),
  );
}
/**
 * Runs `run` once the remote code is here. If it cannot load, the view goes to
 * the error state once, and Retry repeats the request.
 */
export function handleRemoteLoad(
  host: DataViewHost,
  query: WarDataViewQuery,
  run: (module: typeof import('./features/remote.js')) => void | Promise<void>,
): Promise<void> {
  host.loadQueued = true;
  return remoteModule(host).then(
    (module: typeof import('./features/remote.js') | undefined) => {
      if (module) return run(module);
      if (!host.loadQueued) return;
      host.loadQueued = false;
      host.lastQuery = query;
      host.setLoadState('loading', 'request');
      fail(host, {
        message: host.getMessage('announce.loadError'),
      } as WarDataViewError);
    },
  );
}
