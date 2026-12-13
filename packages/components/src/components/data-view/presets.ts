import type { WarDataViewQueryState } from './querystate.js';

export type WarDataViewPresetScope =
  'sort' | 'search' | 'facets' | 'expression';

export interface WarDataViewPreset {
  id: string;
  name: string;
  /** Built-in presets cannot be renamed or deleted. */
  builtIn?: boolean;
  /** Snapshot format version. */
  v?: 1;
  state: Partial<WarDataViewQueryState>;
}
export interface WarDataViewPresetStorage {
  list(): Promise<WarDataViewPreset[]>;
  save(preset: WarDataViewPreset): Promise<void>;
  remove(id: string): Promise<void>;
}
export interface WarDataViewPresetChange {
  action: 'save' | 'apply' | 'rename' | 'delete';
  preset: WarDataViewPreset;
}

export function memoryPresetStorage(): WarDataViewPresetStorage {
  const map = new Map<string, WarDataViewPreset>();
  return {
    list: () => Promise.resolve([...map.values()]),
    save: (p) => {
      map.set(p.id, p);
      return Promise.resolve();
    },
    remove: (id) => {
      map.delete(id);
      return Promise.resolve();
    },
  };
}

/** Stores presets under one localStorage key; storage failures reject so the UI can report them. */
export function localPresetStorage(
  key = 'war-data-view-presets',
): WarDataViewPresetStorage {
  const read = (): WarDataViewPreset[] => {
    try {
      const raw = globalThis.localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as WarDataViewPreset[]) : [];
    } catch {
      throw new Error('Presets storage is unavailable');
    }
  };
  const write = (list: WarDataViewPreset[]): void => {
    try {
      globalThis.localStorage.setItem(key, JSON.stringify(list));
    } catch {
      throw new Error('Presets storage is unavailable');
    }
  };
  return {
    list: () => Promise.resolve().then(read),
    save: (p) =>
      Promise.resolve().then(() =>
        write([...read().filter((x) => x.id !== p.id), p]),
      ),
    remove: (id) =>
      Promise.resolve().then(() => write(read().filter((x) => x.id !== id))),
  };
}

/** Limits a query state to the preset scope. */
export function scopedState(
  state: WarDataViewQueryState,
  scope: WarDataViewPresetScope[],
): Partial<WarDataViewQueryState> {
  const out: Partial<WarDataViewQueryState> = {};
  if (scope.includes('sort')) out.sort = state.sort;
  if (scope.includes('search')) {
    out.search = state.search;
    out.scope = state.scope;
  }
  if (scope.includes('facets')) out.facets = state.facets;
  if (scope.includes('expression')) out.expression = state.expression;
  return out;
}

import { registerDataViewFeatures } from './features.js';
registerDataViewFeatures({ localPresetStorage, scopedState });
