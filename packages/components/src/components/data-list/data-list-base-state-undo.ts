import { DataListBaseServerQuery } from './data-list-base-server-query.js';
import { getDataListHost } from './data-list-host.js';
import { closePersistedState, getState, redoState, resetState, setState, undoState } from './data-list-state-undo.js';
import { type WarDataListStateSnapshot } from './state.js';

export class DataListBaseStateUndo extends DataListBaseServerQuery {
  getState(): WarDataListStateSnapshot { return getState(getDataListHost(this)); }

  /** Restores a snapshot; older versions migrate first. Returns false when it cannot be used. */
  setState(snapshot: WarDataListStateSnapshot | Record<string, unknown>,): boolean { return setState(getDataListHost(this), snapshot); }

  undoState(): boolean { return undoState(getDataListHost(this)); }

  redoState(): boolean { return redoState(getDataListHost(this)); }

  resetState(): void { resetState(getDataListHost(this)); }

  clearPersistedState(): void { closePersistedState(getDataListHost(this)); }
}
