import type { DataViewHost } from './data-view-host.js';
import type { WarDataViewSubscribable, WarDataViewEmission } from './types.js';
import { getAccept } from './data-view-remote-requery.js';
import { remoteModule, remoteLoaded } from './data-view-remote-mutations.js';

/** Executes flushStream for WarDataView. */
export function applyStream(host: DataViewHost): void {
  if (host.paused || !host.isConnected) return;
  const values = host.emissions.splice(0);
  for (const value of values) {
    if (Array.isArray(value)) getAccept(host, value, 'stream');
    else {
      if (value.added?.length) void host.addItems(value.added);
      if (value.updated?.length) void host.updateItems(value.updated);
      if (value.removed?.length) void host.removeItems(value.removed);
      if (host.state === 'loading') getAccept(host, host.rows, 'stream');
    }
  }
  if (host.streamDone && host.state === 'loading')
    getAccept(host, [], 'stream-complete');
}
/** Executes bindStream for WarDataView. */
export function handleBindStream(
  host: DataViewHost,
  source: WarDataViewSubscribable | AsyncIterable<WarDataViewEmission>,
): void {
  const loaded = remoteLoaded(host);
  if (loaded) loaded.bindStream.call(host, source);
  else
    void remoteModule(host).then((m) => {
      if (host.source === source) m.bindStream.call(host, source);
    });
}
/** Executes pauseStream for WarDataView. */
export function pauseStream(host: DataViewHost): void {
  host.paused = true;
}
/** Executes resumeStream for WarDataView. */
export function toggleStream(host: DataViewHost): void {
  host.paused = false;
  applyStream(host);
}
