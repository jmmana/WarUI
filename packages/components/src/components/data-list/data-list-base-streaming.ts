import { DataListBaseStateUndo } from './data-list-base-state-undo.js';
import { getDataListHost } from './data-list-host.js';
import { applyPatch,stream } from './data-list-streaming.js';
import type { RequestRun } from './data-list-types.js';
import type { WarDataListPatch,WarDataListSource } from './types.js';

export class DataListBaseStreaming extends DataListBaseStateUndo {
  private stream(run: RequestRun, source: WarDataListSource, attempt: number,): void { stream(getDataListHost(this), run, source, attempt); }

  applyPatch(ops: WarDataListPatch[]): void { applyPatch(getDataListHost(this), ops); }
}
