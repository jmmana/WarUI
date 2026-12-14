/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type { WarDataViewState, WarDataViewStateSlice } from './state.js';

export interface WarDataViewSavedView {
  id: string;
  name: string;
  state: WarDataViewState;
  createdAt: number;
}
export interface WarDataViewSavedViews {
  /** Storage for the view list; defaults to localStorage. */
  store?: {
    load(): WarDataViewSavedView[];
    save(views: WarDataViewSavedView[]): void;
  };
  key?: string;
  slices?: WarDataViewStateSlice[];
}

type Host = any;
const cache = new WeakMap<object, WarDataViewSavedView[]>();

function storeOf(host: Host): NonNullable<WarDataViewSavedViews['store']> {
  const config: WarDataViewSavedViews | undefined =
    host.stateOptions?.savedViews;
  if (config?.store) return config.store;
  const key = `war-data-view-views:${config?.key ?? host.persistKey ?? 'default'}`;
  return {
    load: () => {
      try {
        return JSON.parse(localStorage.getItem(key) ?? '[]');
      } catch {
        return [];
      }
    },
    save: (views) => localStorage.setItem(key, JSON.stringify(views)),
  };
}

function views(host: Host): WarDataViewSavedView[] {
  let list = cache.get(host);
  if (!list) {
    list = storeOf(host).load();
    cache.set(host, list);
  }
  return list;
}

function commit(host: Host, list: WarDataViewSavedView[]): void {
  cache.set(host, list);
  storeOf(host).save(list);
  host.emit('views-change', {
    views: list.map(({ id, name }) => ({ id, name })),
  });
}

export function listViews(host: Host): { id: string; name: string }[] {
  return views(host).map(({ id, name }) => ({ id, name }));
}

/** Saves the current state under a name; the same name replaces the older view. */
export function saveView(host: Host, name: string): string | undefined {
  const label = name.trim().slice(0, 80);
  if (!label) return undefined;
  const slices = host.stateOptions?.savedViews?.slices ?? [
    'layout',
    'sort',
    'filters',
    'grouping',
    'page',
  ];
  const state = dataViewFeatures.getState!(host, { include: slices });
  const list = views(host);
  const existing = list.find((view) => view.name === label);
  const view: WarDataViewSavedView = {
    id: existing?.id ?? `v${Date.now().toString(36)}${list.length}`,
    name: label,
    state,
    createdAt: Date.now(),
  };
  commit(host, [...list.filter((entry) => entry !== existing), view]);
  return view.id;
}

export function applyView(host: Host, id: string): boolean {
  const view = views(host).find((entry) => entry.id === id);
  if (!view) return false;
  dataViewFeatures.setState?.(host, view.state);
  host.emit('view-applied', { id, name: view.name });
  return true;
}

export function deleteView(host: Host, id: string): boolean {
  const list = views(host);
  if (!list.some((view) => view.id === id)) return false;
  commit(
    host,
    list.filter((view) => view.id !== id),
  );
  return true;
}

registerDataViewFeatures({ listViews, saveView, applyView, deleteView });
