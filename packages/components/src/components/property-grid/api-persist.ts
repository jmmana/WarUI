/** Saving and loading through an adapter, and reset (F07, F08, F10). */
import type { Core } from './api-core.js';
import { getParts, getPicked, getChangedParts, PARTS } from './api-parts.js';
import type { Snapshot } from './api-snapshot.js';
import { getStorage } from './api-storage.js';
import type { WarPropertyApiState, WarPropertyStatePart } from './api-types.js';
import { getRegion } from './binding.js';
import { getState } from './grid-state.js';

const MAX_SEARCH = 500;

export function createPersistence(core: Core, snapshot: Snapshot) {
  const { options } = core;
  let storage = getStorage(options);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let loading = false;
  let written = '';
  /** The state the user started from while an adapter answers. */
  let before: WarPropertyApiState | undefined;

  const fail = (
    operation: 'load' | 'save' | 'clear',
    error: unknown,
  ): false => {
    core.emitter.emit('stateError', { operation, error });
    core.grid.dispatchEvent(
      new CustomEvent('war-state-error', {
        detail: { operation, error },
        bubbles: true,
      }),
    );
    return false;
  };

  /** The parts that are stored: the search text only when asked. */
  const getStored = (): WarPropertyStatePart[] =>
    getParts({
      include: options.stateInclude,
      exclude: options.stateExclude,
    }).filter(
      (part) => part !== 'searchText' || options.persistSearch === true,
    );

  function getPayload(): string {
    const state = getPicked(snapshot.getState(), getStored());
    const searchText = state.searchText?.slice(0, MAX_SEARCH);
    return JSON.stringify({
      ...state,
      version: 1,
      ...(searchText !== undefined && { searchText }),
    });
  }

  /** Writes now; false when there is no key or the storage refuses. */
  async function saveState(): Promise<boolean> {
    clearTimeout(timer);
    timer = undefined;
    if (!options.stateKey) return false;
    try {
      const text = getPayload();
      if (text === written) return true;
      await storage.set(options.stateKey, text);
      written = text;
      return true;
    } catch (error) {
      return fail('save', error);
    }
  }

  /** Parts the user touched while a slow adapter answered keep their value. */
  function applyLoaded(text: string): boolean {
    const saved = JSON.parse(text) as WarPropertyApiState;
    if (saved?.version !== 1) throw new Error('Not a saved state.');
    const touched = before ? getChangedParts(before, snapshot.getState()) : [];
    const parts = getStored().filter((part) => !touched.includes(part));
    core.source = 'restore';
    core.trigger = 'restore';
    return snapshot.applyState(getPicked(saved, parts));
  }

  /** Reads and applies what was saved; false when there is nothing usable. */
  function loadState(): Promise<boolean> {
    const { stateKey } = options;
    if (!stateKey) return Promise.resolve(false);
    before = core.isReady() ? snapshot.getState() : undefined;
    const take = (text: string | null | undefined): boolean => {
      loading = false;
      if (text === null || text === undefined) return false;
      try {
        return applyLoaded(text);
      } catch (error) {
        return fail('load', error);
      }
    };
    const refuse = (error: unknown): boolean => {
      loading = false;
      return fail('load', error);
    };
    loading = true;
    try {
      const answer = storage.get(stateKey);
      // At once when it can, so the first paint already has the state.
      if (answer instanceof Promise) return answer.then(take, refuse);
      return Promise.resolve(take(answer));
    } catch (error) {
      return Promise.resolve(refuse(error));
    }
  }

  function handleReady(): void {
    if (loading) before ??= snapshot.getState();
  }

  /** Saves after a quiet moment; one write for many changes. */
  function schedule(): void {
    if (!options.persistState || options.autoSaveState === false) return;
    if (loading) return;
    clearTimeout(timer);
    timer = setTimeout(() => void saveState(), options.stateSaveDelay ?? 500);
  }

  /** Writes what still waits for its moment. */
  function flush(): void {
    if (timer !== undefined) void saveState();
  }

  /** Removes the stored state; the grid keeps what it shows. */
  async function clearState(): Promise<boolean> {
    clearTimeout(timer);
    timer = undefined;
    written = '';
    if (!options.stateKey) return false;
    try {
      await storage.remove(options.stateKey);
      return true;
    } catch (error) {
      return fail('clear', error);
    }
  }

  return { saveState, loadState, clearState, schedule, flush, handleReady };
}

/** Back to the configured defaults, all parts or some (F10). */
export function createReset(core: Core, snapshot: Snapshot) {
  const { grid } = core;
  const initial = {
    nameWidth: grid.nameWidth,
    search: grid.search,
    sorting: grid.sorting,
    sortMode: grid.sortMode,
    searchOptions: grid.searchOptions,
  };

  function applyDefaults(part: WarPropertyStatePart): void {
    const state = getState(grid);
    if (part === 'expandedCategories') {
      state.open.clear();
      state.closed.clear();
      // `expanded` of the descriptors applies again.
      state.initial.clear();
    }
    if (part === 'splitterWidth') grid.nameWidth = initial.nameWidth;
    if (part === 'searchText') {
      grid.search = initial.search;
      grid.searchOptions = initial.searchOptions;
    }
    if (part === 'sortMode') {
      grid.sorting = initial.sorting;
      grid.sortMode = initial.sortMode;
    }
    const scroller = core.scroller();
    if (part === 'scroll' && scroller) scroller.scrollTop = 0;
  }

  return function resetState(parts: readonly WarPropertyStatePart[] = PARTS) {
    core.source = 'api';
    for (const part of parts) applyDefaults(part);
    const { defaultState } = core.options;
    if (defaultState)
      snapshot.applyState({
        ...getPicked({ ...defaultState, version: 1 }, parts),
      });
    grid.requestUpdate();
    core.emitter.emit('stateReset', { parts, source: 'api' });
    grid.dispatchEvent(
      new CustomEvent('war-state-reset', {
        detail: { parts },
        bubbles: true,
      }),
    );
    getRegion(grid).announce(core.context().text('propertyGridLayoutReset'));
  };
}
