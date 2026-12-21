import { DataListBaseStateUndo } from './data-list-base-state-undo.js';
import { getDataListHost } from './data-list-host.js';
import { applyPatch } from './data-list-streaming.js';
import type { WarDataListPatch } from './types.js';

export class DataListBaseStreaming extends DataListBaseStateUndo {

  applyPatch(ops: WarDataListPatch[]): void { applyPatch(getDataListHost(this), ops); }
}
