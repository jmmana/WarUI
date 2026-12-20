import { DataListBaseServerQuery } from './data-list-base-server-query.js';
import { getDataListHost } from './data-list-host.js';
import { clearPersistedState,getState,redoState,replayState,resetState,restoreState,setState,stateStore,stateTick,undoState } from './data-list-state-undo.js';
import { type WarDataListStateSnapshot } from './state.js';

export class DataListBaseStateUndo extends DataListBaseServerQuery {
  getState(): WarDataListStateSnapshot { return getState(getDataListHost(this)); }

  /** Restores a snapshot; older versions migrate first. Returns false when it cannot be used. */
  setState(snapshot: WarDataListStateSnapshot | Record<string, unknown>,): boolean { return setState(getDataListHost(this), snapshot); }

  private stateStore() { return stateStore(getDataListHost(this)); }

  private restoreState(): void { restoreState(getDataListHost(this)); }

  private stateTick(): void { stateTick(getDataListHost(this)); }

  private replayState(state: Record<string, unknown>): void { replayState(getDataListHost(this), state); }

  undoState(): boolean { return undoState(getDataListHost(this)); }

  redoState(): boolean { return redoState(getDataListHost(this)); }

  resetState(): void { resetState(getDataListHost(this)); }

  clearPersistedState(): void { clearPersistedState(getDataListHost(this)); }
}
