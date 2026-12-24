/**
 * The list of saved views and its store. A store may answer later: changes made
 * meanwhile wait and go on top of what it held, so nothing saved is overwritten.
 */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return */
import type { WarDataViewSavedView, WarDataViewSavedViews } from './statesaved.js';

type Host = any;
export type WarDataViewListChange = (list: WarDataViewSavedView[]) => WarDataViewSavedView[];

interface Book {
  list?: WarDataViewSavedView[];
  /** Changes made before the store answered. */
  pending: WarDataViewListChange[];
  isLoading: boolean;
  waiting: (() => void)[];
}

const books = new WeakMap<object, Book>();

function getBook(host: Host): Book {
  const view = host as object;
  let book = books.get(view);
  if (!book) books.set(view, (book = { pending: [], isLoading: false, waiting: [] }));
  return book;
}

/** The store of the app, or web storage. */
function getViewStore(host: Host): NonNullable<WarDataViewSavedViews['store']> {
  const config: WarDataViewSavedViews | undefined = host.stateOptions?.savedViews;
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

/** The views as far as they are known: the stored list, or what was saved while it loads. */
export function getKnownViews(host: Host): WarDataViewSavedView[] {
  const book = getBook(host);
  return book.list ?? book.pending.reduce((list, change) => change(list), [] as WarDataViewSavedView[]);
}

/** True once the store has answered. */
export const hasLoadedViews = (host: Host): boolean => !!getBook(host).list;

/** `views-change`, and the menu is drawn again. */
function handleViewsNews(host: Host, list: WarDataViewSavedView[]): void {
  host.emit('views-change', {
    views: list.map(({ id, name }) => ({ id, name })),
    defaultId: list.find((view) => view.isDefault)?.id,
  });
  host.requestUpdate();
}

function setViews(host: Host, list: WarDataViewSavedView[]): void {
  getBook(host).list = list;
  void new Promise<void>((resolve) => resolve(getViewStore(host).save(list))).catch((error: unknown) =>
    host.emit('persist-error', { phase: 'save', message: String(error) }),
  );
  handleViewsNews(host, list);
}

/** The store answered: what waited goes on top, and the list is stored once. */
function applyLoadedViews(host: Host, views: WarDataViewSavedView[], isLate: boolean): void {
  const book = getBook(host);
  const list = book.pending.reduce((kept, change) => change(kept), views);
  book.isLoading = false;
  book.list = list;
  if (book.pending.splice(0).length) setViews(host, list);
  else if (isLate) handleViewsNews(host, list);
  for (const run of book.waiting.splice(0)) run();
}

/** Asks the store, unless it has answered or is being asked; after a failure it is asked again. */
export function handleViewsLoad(host: Host): void {
  const book = getBook(host);
  if (book.list || book.isLoading) return;
  const fail = (error: unknown): void => {
    book.isLoading = false;
    host.emit('persist-error', { phase: 'load', message: String(error) });
  };
  book.isLoading = true;
  try {
    const loaded = getViewStore(host).load();
    if (Array.isArray(loaded)) applyLoadedViews(host, loaded, false);
    else void Promise.resolve(loaded).then((views) => applyLoadedViews(host, views ?? [], true), fail);
  } catch (error) {
    fail(error);
  }
}

/** Changes the list and stores it; before the store has answered, the change waits. */
export function handleViewsChange(host: Host, change: WarDataViewListChange): void {
  const book = getBook(host);
  if (book.list) return setViews(host, change(book.list));
  book.pending.push(change);
  host.requestUpdate();
}

/** Runs `run` when the store has answered; at once when it already has. */
export function handleWhenViewsLoaded(host: Host, run: () => void): void {
  if (getBook(host).list) run();
  else getBook(host).waiting.push(run);
}
