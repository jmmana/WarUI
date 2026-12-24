/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { syncViewMenu } from './statemenu.js';
import type { WarDataViewState, WarDataViewStateSlice } from './state.js';

export interface WarDataViewSavedView {
  id: string;
  name: string;
  state: WarDataViewState;
  createdAt: number;
  /** Applied when the view appears. */
  isDefault?: boolean;
}
export interface WarDataViewSavedViews {
  /** Storage for the view list; defaults to localStorage. */
  store?: {
    load(): WarDataViewSavedView[] | Promise<WarDataViewSavedView[]>;
    save(views: WarDataViewSavedView[]): void | Promise<void>;
  };
  key?: string;
  slices?: WarDataViewStateSlice[];
  /** An element of the app that the view menu is drawn into. */
  menu?: HTMLElement;
  /** Asked before a view replaces another of the same name; without it the newer one wins. */
  confirmOverwrite?: (name: string) => boolean;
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

const loading = new WeakSet<object>();

function getViews(host: Host): WarDataViewSavedView[] {
  let list = cache.get(host);
  if (list) return list;
  const loaded = storeOf(host).load();
  if (Array.isArray(loaded)) {
    cache.set(host, (list = loaded));
    return list;
  }
  if (!loading.has(host)) {
    loading.add(host);
    void loaded.then(
      (views) => {
        cache.set(host, [...views, ...(cache.get(host) ?? [])]);
        loading.delete(host);
        emitViews(host, getViews(host));
        host.requestUpdate();
      },
      (error: unknown) => host.emit('persist-error', { phase: 'load', message: String(error) }),
    );
  }
  return [];
}

function emitViews(host: Host, list: WarDataViewSavedView[]): void {
  host.emit('views-change', {
    views: list.map(({ id, name }) => ({ id, name })),
    defaultId: list.find((view) => view.isDefault)?.id,
  });
}

function setViews(host: Host, list: WarDataViewSavedView[]): void {
  cache.set(host, list);
  void Promise.resolve(storeOf(host).save(list)).catch((error: unknown) =>
    host.emit('persist-error', { phase: 'save', message: String(error) }),
  );
  emitViews(host, list);
  host.requestUpdate();
}

/** The saved views, without their states. */
export function getViewList(host: Host): { id: string; name: string; isDefault?: boolean }[] {
  return getViews(host).map(({ id, name, isDefault }) => ({ id, name, ...(isDefault ? { isDefault } : {}) }));
}

/** The view applied last, and what the view's state was just after. */
const active = new WeakMap<object, { id: string; snapshot?: string }>();

const getSlices = (host: Host): WarDataViewStateSlice[] =>
  host.stateOptions?.savedViews?.slices ?? ['layout', 'sort', 'filters', 'grouping', 'page'];

const getSnapshot = (host: Host): string => JSON.stringify(dataViewFeatures.getState!(host, { include: getSlices(host) }));

/** The applied view and whether the state has moved away from it. */
export function getViewStatus(host: Host): { id: string; name: string; isModified: boolean } | undefined {
  const current = active.get(host);
  const view = current && getViews(host).find((entry) => entry.id === current.id);
  if (!current || !view) return undefined;
  const now = getSnapshot(host);
  current.snapshot ??= now;
  return { id: view.id, name: view.name, isModified: now !== current.snapshot };
}

const isSameName = (a: string, b: string): boolean => a.localeCompare(b, undefined, { sensitivity: 'accent' }) === 0;

/** Saves the current state under a name; the same name, in any case, replaces the older view. */
export function handleViewSave(host: Host, name: string): string | undefined {
  const label = name.trim().slice(0, 80);
  if (!label) return undefined;
  const state = dataViewFeatures.getState!(host, { include: getSlices(host) });
  const list = getViews(host);
  const existing = list.find((view) => isSameName(view.name, label));
  const confirm = host.stateOptions?.savedViews?.confirmOverwrite;
  if (existing && confirm && !confirm(existing.name)) return undefined;
  const view: WarDataViewSavedView = {
    id: existing?.id ?? `v${Date.now().toString(36)}${list.length}`,
    name: label,
    state,
    createdAt: Date.now(),
    ...(existing?.isDefault ? { isDefault: true } : {}),
  };
  active.set(host, { id: view.id });
  setViews(host, [...list.filter((entry) => entry !== existing), view]);
  return view.id;
}

/** The name 2.0.0 exported. */
export const saveView = handleViewSave;

/** False when the view is gone or another one has the name. */
export function handleViewRename(host: Host, id: string, name: string): boolean {
  const label = name.trim().slice(0, 80);
  const list = getViews(host);
  if (!label || !list.some((view) => view.id === id)) return false;
  if (list.some((view) => view.id !== id && isSameName(view.name, label))) return false;
  setViews(host, list.map((view) => (view.id === id ? { ...view, name: label } : view)));
  return true;
}

/** Makes one view the default; no id, or the current default again, leaves none. */
export function setDefaultView(host: Host, id?: string): void {
  setViews(
    host,
    getViews(host).map(({ isDefault, ...view }) =>
      view.id === id && !isDefault ? { ...view, isDefault: true } : view,
    ),
  );
}

/** Applies a saved view; false when it is gone. */
export function applyView(host: Host, id: string): boolean {
  const view = getViews(host).find((entry) => entry.id === id);
  if (!view) return false;
  active.set(host, { id });
  dataViewFeatures.setState?.(host, view.state);
  host.emit('view-applied', { id, name: view.name });
  host.requestUpdate();
  return true;
}

/** Removes a saved view; false when it is gone. */
export function handleViewDelete(host: Host, id: string): boolean {
  const list = getViews(host);
  if (!list.some((view) => view.id === id)) return false;
  setViews(
    host,
    list.filter((view) => view.id !== id),
  );
  return true;
}

const started = new WeakSet<object>();

/** After a render: applies the default view once and keeps the menu up to date. */
export function syncViews(host: Host): void {
  const config: WarDataViewSavedViews | undefined = host.stateOptions?.savedViews;
  if (!config) return;
  if (!started.has(host)) {
    const list = getViews(host);
    if (!loading.has(host)) {
      started.add(host);
      const first = list.find((view) => view.isDefault);
      if (first) applyView(host, first.id);
    }
  }
  if (config.menu)
    syncViewMenu(config.menu, {
      views: getViewList(host),
      status: getViewStatus(host),
      save: (name) => handleViewSave(host, name),
      apply: (id) => applyView(host, id),
      rename: (id, name) => handleViewRename(host, id, name),
      remove: (id) => handleViewDelete(host, id),
      setDefault: (id) => setDefaultView(host, id),
    });
}

/** The names 2.0.0 exported. */
export const listViews = getViewList;
export const deleteView = handleViewDelete;

registerDataViewFeatures({ listViews: getViewList, saveView: handleViewSave, applyView, deleteView: handleViewDelete });
