/** Saving and loading through an adapter (F07, F08). */
import type { Core } from './api-core.js';
import { getParts, getPicked, getChangedParts } from './api-parts.js';
import type { Snapshot } from './api-snapshot.js';
import { getStorage } from './api-storage.js';
import type {
  WarPropertyApiState,
  WarPropertyStatePart,
  WarStateStorageAdapter,
} from './api-types.js';

const MAX_SEARCH = 500;

interface Store {
  readonly core: Core;
  readonly snapshot: Snapshot;
  readonly storage: WarStateStorageAdapter;
  timer?: ReturnType<typeof setTimeout> | undefined;
  loading: boolean;
  written: string;
  /** The state the user started from while an adapter answers. */
  before?: WarPropertyApiState | undefined;
}

function handleFailure(
  { core }: Store,
  operation: 'load' | 'save' | 'clear',
  error: unknown,
): false {
  core.emitter.emit('stateError', { operation, error });
  core.grid.dispatchEvent(
    new CustomEvent('war-state-error', {
      detail: { operation, error },
      bubbles: true,
    }),
  );
  return false;
}

/** The parts that are stored: the search text only when asked. */
function getStored({ core: { options } }: Store): WarPropertyStatePart[] {
  return getParts({
    include: options.stateInclude,
    exclude: options.stateExclude,
  }).filter((part) => part !== 'searchText' || options.persistSearch === true);
}

function getPayload(store: Store): string {
  const state = getPicked(store.snapshot.getState(), getStored(store));
  const searchText = state.searchText?.slice(0, MAX_SEARCH);
  return JSON.stringify({
    ...state,
    version: 1,
    ...(searchText !== undefined && { searchText }),
  });
}

function closeTimer(store: Store): void {
  clearTimeout(store.timer);
  store.timer = undefined;
}

/** Writes now; false when there is no key or the storage refuses. */
async function handleSave(store: Store): Promise<boolean> {
  const { stateKey } = store.core.options;
  closeTimer(store);
  if (!stateKey) return false;
  try {
    const text = getPayload(store);
    if (text === store.written) return true;
    await store.storage.set(stateKey, text);
    store.written = text;
    return true;
  } catch (error) {
    return handleFailure(store, 'save', error);
  }
}

/** Parts the user touched while a slow adapter answered keep their value. */
function applyLoaded(store: Store, text: string): boolean {
  const { core, snapshot, before } = store;
  const saved = JSON.parse(text) as WarPropertyApiState;
  if (saved?.version !== 1) throw new Error('Not a saved state.');
  const touched = before ? getChangedParts(before, snapshot.getState()) : [];
  const parts = getStored(store).filter((part) => !touched.includes(part));
  core.source = 'restore';
  core.trigger = 'restore';
  return snapshot.applyState(getPicked(saved, parts));
}

function applyText(store: Store, text: string | null | undefined): boolean {
  store.loading = false;
  if (text === null || text === undefined) return false;
  try {
    return applyLoaded(store, text);
  } catch (error) {
    return handleFailure(store, 'load', error);
  }
}

/** Reads and applies what was saved; false when there is nothing usable. */
function loadState(store: Store): Promise<boolean> {
  const { core, snapshot, storage } = store;
  const { stateKey } = core.options;
  if (!stateKey) return Promise.resolve(false);
  store.before = core.isReady() ? snapshot.getState() : undefined;
  const refuse = (error: unknown): boolean => {
    store.loading = false;
    return handleFailure(store, 'load', error);
  };
  store.loading = true;
  try {
    const answer = storage.get(stateKey);
    // At once when it can, so the first paint already has the state.
    if (answer instanceof Promise)
      return answer.then((text) => applyText(store, text), refuse);
    return Promise.resolve(applyText(store, answer));
  } catch (error) {
    return Promise.resolve(refuse(error));
  }
}

/** Saves after a quiet moment; one write for many changes. */
function setSaveTimer(store: Store): void {
  const { options } = store.core;
  if (!options.persistState || options.autoSaveState === false) return;
  if (store.loading) return;
  clearTimeout(store.timer);
  store.timer = setTimeout(
    () => void handleSave(store),
    options.stateSaveDelay ?? 500,
  );
}

/** Removes the stored state; the grid keeps what it shows. */
async function applyClear(store: Store): Promise<boolean> {
  const { stateKey } = store.core.options;
  closeTimer(store);
  store.written = '';
  if (!stateKey) return false;
  try {
    await store.storage.remove(stateKey);
    return true;
  } catch (error) {
    return handleFailure(store, 'clear', error);
  }
}

/** Saving and loading of one grid. */
export function createPersistence(core: Core, snapshot: Snapshot) {
  const storage = getStorage(core.options);
  const store: Store = {
    core,
    snapshot,
    storage,
    loading: false,
    written: '',
  };
  return {
    saveState: () => handleSave(store),
    loadState: () => loadState(store),
    clearState: () => applyClear(store),
    schedule: () => setSaveTimer(store),
    /** Writes what still waits for its moment. */
    flush: (): void => {
      if (store.timer !== undefined) void handleSave(store);
    },
    handleReady: (): void => {
      if (store.loading) store.before ??= snapshot.getState();
    },
  };
}
