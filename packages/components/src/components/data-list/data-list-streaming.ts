/** The old path of the streaming functions, kept for deep imports. */
import type { DataListHost } from './data-list-host.js';
import type { RequestRun } from './data-list-types.js';
import type { WarDataListPatch, WarDataListSource } from './types.js';
import { handleSetItems } from './data-list-items-source.js';
import { failure } from './data-list-loading-pages.js';
import { finish } from './data-list-requests-mutations.js';
import * as streaming from './features/streaming.js';

/** Follows a streaming source until it ends or its run is cancelled. */
export function loadStream(host: DataListHost, run: RequestRun, source: WarDataListSource, attempt: number): void {
  streaming.loadStream(host, run, source, attempt, { failure, finish });
}

/** Applies patch operations to the items. */
export function applyPatch(host: DataListHost, ops: WarDataListPatch[]): void {
  streaming.applyPatch(host, ops, handleSetItems);
}
