import type { DataViewHost } from './data-view-host.js';
import type { WarDataViewSubscribable, WarDataViewEmission } from './types.js';
import { remoteLoaded } from './data-view-remote-mutations.js';
import { handleRemoteLoad } from './data-view-remote-load.js';

/** Executes flushStream for WarDataView. */
export function flushStream(host: DataViewHost): void {
  if (host.paused || !host.isConnected) return;
  const values = host.emissions.splice(0);
  for (const value of values) {
    if (Array.isArray(value)) host.accept(value, 'stream');
    else {
      if (value.added?.length) void host.addItems(value.added);
      if (value.updated?.length) void host.updateItems(value.updated);
      if (value.removed?.length) void host.removeItems(value.removed);
      if (host.state === 'loading') host.accept(host.rows, 'stream');
    }
  }
  if (host.streamDone && host.state === 'loading')
    host.accept([], 'stream-complete');
}
/** Executes bindStream for WarDataView. */
export function applyStream(
  host: DataViewHost,
  source: WarDataViewSubscribable | AsyncIterable<WarDataViewEmission>,
): void {
  const loaded = remoteLoaded(host);
  if (loaded) loaded.bindStream.call(host, source);
  else
    void handleRemoteLoad(host, host.lastQuery, (m) => {
      host.loadQueued = false;
      if (host.source === source) m.bindStream.call(host, source);
    });
}
/** Executes pauseStream for WarDataView. */
export function pauseStream(host: DataViewHost): void {
  host.paused = true;
}
/** Executes resumeStream for WarDataView. */
export function resumeStream(host: DataViewHost): void {
  host.paused = false;
  host.flushStream();
}
