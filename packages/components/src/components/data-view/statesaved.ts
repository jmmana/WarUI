/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { syncViewMenu } from './statemenu.js';
import { getKnownViews, handleViewsChange, handleViewsLoad, handleWhenViewsLoaded, hasLoadedViews } from './statesavedlist.js';
import { createChangeWatch, restoreOutcomes } from './statestore.js';
import { msg } from './paging-state.js';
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

/** The saved views, without their states. */
export function getViewList(host: Host): { id: string; name: string; isDefault?: boolean }[] {
  handleViewsLoad(host);
  return getSummaries(host);
}

const getSummaries = (host: Host): { id: string; name: string; isDefault?: boolean }[] =>
  getKnownViews(host).map(({ id, name, isDefault }) => ({ id, name, ...(isDefault ? { isDefault } : {}) }));

/** The view applied last, and what the view's state was just after. */
const active = new WeakMap<object, { id: string; snapshot?: string }>();

const getSlices = (host: Host): WarDataViewStateSlice[] =>
  host.stateOptions?.savedViews?.slices ?? ['layout', 'sort', 'filters', 'grouping', 'page'];

const getSnapshot = (host: Host): string => JSON.stringify(dataViewFeatures.getState!(host, { include: getSlices(host) }));

/** The applied view and whether the state has moved away from it. */
export function getViewStatus(host: Host): { id: string; name: string; isModified: boolean } | undefined {
  const current = active.get(host);
  const view = current && getKnownViews(host).find((entry) => entry.id === current.id);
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
  handleViewsLoad(host);
  const isKnown = hasLoadedViews(host);
  const list = getKnownViews(host);
  const existing = list.find((view) => isSameName(view.name, label));
  const confirm = host.stateOptions?.savedViews?.confirmOverwrite as ((old: string) => boolean) | undefined;
  if (isKnown && existing && confirm && !confirm(existing.name)) return undefined;
  const id = existing?.id ?? `v${Date.now().toString(36)}${list.length}`;
  const view = { id, name: label, state: dataViewFeatures.getState!(host, { include: getSlices(host) }), createdAt: Date.now() };
  active.set(host, { id });
  handleViewsChange(host, (held) => {
    const old = held.find((entry) => isSameName(entry.name, label));
    // A view the store turns out to hold already is asked about then.
    if (!isKnown && old && old.id !== id && confirm && !confirm(old.name)) return held;
    return [...held.filter((entry) => entry !== old), { ...view, ...(old?.isDefault ? { isDefault: true } : {}) }];
  });
  return id;
}

/** The name 2.0.0 exported. */
export const saveView = handleViewSave;

/** False when the view is gone or another one has the name; before the store answers, the change waits. */
export function handleViewRename(host: Host, id: string, name: string): boolean {
  const label = name.trim().slice(0, 80);
  if (!label) return false;
  handleViewsLoad(host);
  const isFree = (list: WarDataViewSavedView[]): boolean =>
    list.some((view) => view.id === id) && !list.some((view) => view.id !== id && isSameName(view.name, label));
  if (hasLoadedViews(host) && !isFree(getKnownViews(host))) return false;
  handleViewsChange(host, (list) =>
    isFree(list) ? list.map((view) => (view.id === id ? { ...view, name: label } : view)) : list,
  );
  return true;
}

/** Makes one view the default; no id, or the current default again, leaves none. */
export function setDefaultView(host: Host, id?: string): void {
  handleViewsLoad(host);
  handleViewsChange(host, (list) =>
    list.map(({ isDefault, ...view }) => (view.id === id && !isDefault ? { ...view, isDefault: true } : view)),
  );
}

/** Applies a saved view; false when it is gone. */
export function applyView(host: Host, id: string): boolean {
  handleViewsLoad(host);
  const view = getKnownViews(host).find((entry) => entry.id === id);
  if (!view) return false;
  active.set(host, { id });
  dataViewFeatures.setState?.(host, view.state);
  host.emit('view-applied', { id, name: view.name });
  host.requestUpdate();
  return true;
}

/** Removes a saved view; false when it is gone. */
export function handleViewDelete(host: Host, id: string): boolean {
  handleViewsLoad(host);
  if (hasLoadedViews(host) && !getKnownViews(host).some((view) => view.id === id)) return false;
  handleViewsChange(host, (list) => list.filter((view) => view.id !== id));
  return true;
}

/** True when the address holds a shared link or the view's state, which come before a default view. */
function hasAddressState(host: Host): boolean {
  const { persistence, urlSync, shareLink } = host.stateOptions ?? {};
  const params = new URLSearchParams(location.search);
  if (shareLink && params.has(shareLink.param ?? 'view')) return true;
  const prefix: string = urlSync?.paramPrefix ?? 'dv.';
  return persistence?.storage === 'url' && [...params.keys()].some((name) => name.startsWith(prefix));
}

/**
 * The order on mount: a shared link or URL state, then the persisted state, then
 * the default view. A default that arrives late leaves what the user has changed.
 */
function applyDefaultView(host: Host): void {
  if (hasAddressState(host)) return;
  const getChanged = createChangeWatch(host);
  const apply = (isRestored: boolean): void => {
    const first = getKnownViews(host).find((view) => view.isDefault);
    if (!isRestored && first && !getChanged().length) applyView(host, first.id);
  };
  handleWhenViewsLoaded(host, () => {
    const { persistence } = host.stateOptions ?? {};
    // A store of the app answers later: its restore starts after this draw.
    if (persistence && typeof persistence.storage === 'object')
      void Promise.resolve()
        .then(() => restoreOutcomes.get(host))
        .then((isRestored) => apply(!!isRestored));
    else apply(restoreOutcomes.get(host) === true);
  });
}

const started = new WeakSet<object>();

/** The menu's words, from the view's texts. */
const getMenuText = (host: Host) => (key: string, fallback: string, values?: Record<string, string>): string =>
  msg(host as never, `views.${key}`, fallback, values).replace(/[\u2066-\u2069]/g, '');

/** After a render: loads the views once, applies the default and keeps the menu up to date. */
export function syncViews(host: Host): void {
  const config: WarDataViewSavedViews | undefined = host.stateOptions?.savedViews;
  if (!config) return;
  if (!started.has(host)) {
    started.add(host);
    applyDefaultView(host);
    handleViewsLoad(host);
  }
  if (config.menu)
    syncViewMenu(config.menu, {
      views: getSummaries(host),
      status: getViewStatus(host),
      text: getMenuText(host),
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
