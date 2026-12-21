import type { DataListHost } from './data-list-host.js';
import type { WarDataListQueryFilterModel,WarDataListQuerySortEntry } from './query.js';
import type { WarDataListStateSnapshot } from './state.js';
import { WarDataListDebouncer,decodeState,encodeState,migrateState,pickSlices } from './state.js';
import type { WarDataListDensity } from './types.js';

/** Executes setState for WarDataList. */
export function setState(host: DataListHost, snapshot: WarDataListStateSnapshot | Record<string, unknown>,): boolean {
  const result = migrateState(
    snapshot,
    host.stateVersion,
    host.stateMigrations,
  );
  if (!result) {
    host.event('stateRestoreFailed', {
      version: (snapshot as { version?: unknown }).version,
    });
    return false;
  }
  const state = pickSlices(result.state, host.stateSlices);
  host.applyingState = true;
  try {
    if ('sort' in state)
      host.sortModel = state.sort as WarDataListQuerySortEntry[] | undefined;
    if ('filter' in state)
      host.filterModel = state.filter as
        WarDataListQueryFilterModel | undefined;
    if (typeof state.search === 'string') host.searchTerm = state.search;
    if (Array.isArray(state.selection))
      host.selectedKeys = [...state.selection];
    if (typeof state.layout === 'string')
      host.setLayout(state.layout, 'user');
    if (typeof state.density === 'string')
      host.setDensity(state.density as WarDataListDensity);
    if (typeof state.page === 'number') host.page = state.page;
    if (typeof state.pageSize === 'number') host.pageSize = state.pageSize;
    if (Array.isArray(state.collapsedGroups))
      host.collapsedGroups = new Set(state.collapsedGroups);
    if (Array.isArray(state.expandedNodes)) {
      host.expandedNodes = new Set(state.expandedNodes);
      host.treeInitialised = true;
    }
    host.dirty = true;
    host.forceAll = true;
    host.requestUpdate();
  } finally {
    host.applyingState = false;
  }
  host.event('stateRestore', { state, migrated: result.migrated });
  return true;
}

/** Executes stateStore for WarDataList. */
export function stateStore(host: DataListHost) {
  return (
    host.stateAdapter ??
    (() => {
      try {
        return globalThis.localStorage;
      } catch {
        return undefined;
      }
    })()
  );
}

/** Executes restoreState for WarDataList. */
export function applyState(host: DataListHost): void {
  if (!host.stateKey) return;
  try {
    const stored = decodeState(stateStore(host)?.getItem(host.stateKey));
    if (stored) host.setState(stored);
  } catch {
    /* storage unavailable */
  }
}

/** Executes stateTick for WarDataList. */
export function syncStateTick(host: DataListHost): void {
  if (!host.stateKey && !host.stateHistory && !host.crossTabSync) return;
  if (host.applyingState) return;
  const text = encodeState(host.getState());
  if (text === host.lastStateText) return;
  const previous = host.lastStateText;
  host.lastStateText = text;
  if (!previous) return;
  host.stateTimer = new WarDataListDebouncer(host.stateDebounceMs);
  host.stateTimer.run(() => {
    if (host.stateKey) {
      try {
        stateStore(host)?.setItem(host.stateKey, text);
      } catch {
        /* storage may be full */
      }
    }
    if (host.stateHistory && !host.stateReplaying) {
      const before = decodeState(previous);
      const after = decodeState(text);
      if (before && after)
        host.stateTrail.push({
          label: 'State',
          undo: () => replayState(host, before),
          redo: () => replayState(host, after),
        });
    }
    if (
      host.crossTabSync &&
      host.stateKey &&
      typeof BroadcastChannel !== 'undefined'
    ) {
      host.channel ??= new BroadcastChannel(`war-data-list:${host.stateKey}`);
      host.channel.onmessage = (message: MessageEvent<string>) => {
        const incoming = decodeState(message.data);
        if (
          incoming &&
          encodeState(incoming as WarDataListStateSnapshot) !==
            host.lastStateText
        )
          replayState(host, incoming);
      };
      host.channel.postMessage(text);
    }
    host.event('stateChange', { state: decodeState(text) });
  });
}

/** Executes replayState for WarDataList. */
export function replayState(host: DataListHost, state: Record<string, unknown>): void {
  host.stateReplaying = true;
  host.setState(state);
  host.lastStateText = encodeState(host.getState());
  host.stateReplaying = false;
}

/** Executes undoState for WarDataList. */
export function undoState(host: DataListHost): boolean {
  return !!host.stateTrail.undo();
}

/** Executes redoState for WarDataList. */
export function redoState(host: DataListHost): boolean {
  return !!host.stateTrail.redo();
}

/** Executes resetState for WarDataList. */
export function resetState(host: DataListHost): void {
  host.applyingState = true;
  host.sortModel = host.defaultSort ? [...host.defaultSort] : undefined;
  host.filterModel = undefined;
  host.searchTerm = '';
  host.selectedKeys = [];
  host.collapsedGroups = new Set();
  host.expandedNodes = new Set();
  host.treeInitialised = false;
  host.applyingState = false;
  host.dirty = true;
  host.forceAll = true;
  host.requestUpdate();
  host.event('stateReset', {});
}

/** Executes clearPersistedState for WarDataList. */
export function closePersistedState(host: DataListHost): void {
  host.clearStoredState();
  if (!host.stateKey) return;
  try {
    stateStore(host)?.setItem(host.stateKey, '');
  } catch {
    /* ignore */
  }
}

/** Executes getState for WarDataList. */
export function getState(host: DataListHost): WarDataListStateSnapshot {
  const full: WarDataListStateSnapshot = {
    version: host.stateVersion,
    sort: host.sortModel,
    filter: host.filterModel,
    search: host.searchTerm,
    selection: [...host.selectedKeys] as (string | number)[],
    layout: host.currentLayout(),
    density: host.currentDensity(),
    page: host.pagingMode === 'pages' ? host.page : undefined,
    pageSize: host.pageSize || undefined,
    collapsedGroups: [...host.collapsedGroups],
    expandedNodes: [...host.expandedNodes] as (string | number)[],
  };
  return pickSlices(full, host.stateSlices);
}
