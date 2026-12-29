/** Turns typing, label chips and the `query` property into reloads. Reached only through the data feature. */
import { getBoardUi } from './board-state.js';
import { loadBoard } from './data-load.js';
import { appliedQueries, getServerQuery } from './data-query.js';
import type { KanbanQuery } from './data-types.js';
import type { KanbanHost } from './kanban-host.js';

const DEFAULT_DEBOUNCE = 300;

interface QueryState {
  /** The search text and labels last seen. */
  typed: string;
  /** The query the cards on the board were read with. */
  loaded: string;
  timer?: ReturnType<typeof setTimeout>;
}

const states = new WeakMap<KanbanHost, QueryState>();

/** Returns the search text and the label chips as one value to compare. */
function getTyped(host: KanbanHost): string {
  return JSON.stringify([
    host.searchText ?? '',
    [...getBoardUi(host).labels].sort(),
  ]);
}

/** Returns the state of one board, noting what it starts with. */
function getState(host: KanbanHost): QueryState {
  let state = states.get(host);
  if (!state) {
    const search = getServerQuery(host)?.search;
    if (search && host.searchText === undefined) host.searchText = search;
    state = {
      typed: getTyped(host),
      loaded: JSON.stringify(getServerQuery(host) ?? null),
    };
    states.set(host, state);
  }
  return state;
}

/** Reads every column again when the server is asked something else. */
function handleQueryReload(host: KanbanHost): void {
  const state = getState(host);
  const next = JSON.stringify(getServerQuery(host) ?? null);
  if (next === state.loaded) return;
  state.loaded = next;
  void loadBoard(host);
}

/** Returns a copy of an object without some of its properties. */
function getWithout<T extends object>(value: T, ...names: string[]): T {
  return Object.fromEntries(
    Object.entries(value).filter(([name]) => !names.includes(name)),
  ) as T;
}

/** Offers the app the query the user made; an uncontrolled board applies it. */
function applyTypedQuery(host: KanbanHost): void {
  const current = getServerQuery(host);
  if (!current) return;
  const { labels } = getBoardUi(host);
  const { filters } = current;
  const rest = getWithout(current, 'search', 'filters');
  const others = getWithout(filters ?? {}, 'labels');
  const merged = {
    ...others,
    ...(labels.size ? { labels: [...labels] } : {}),
  };
  const next: KanbanQuery = {
    ...rest,
    ...(host.searchText ? { search: host.searchText } : {}),
    ...(Object.keys(merged).length ? { filters: merged } : {}),
  };
  host.onQueryChange?.(next);
  if (host.query !== undefined) return;
  appliedQueries.set(host, next);
  handleQueryReload(host);
}

/** Waits for the typing to stop before it asks the server. */
export function handleTypedQuery(host: KanbanHost): void {
  const state = getState(host);
  const typed = getTyped(host);
  if (typed === state.typed) return;
  state.typed = typed;
  if (!getServerQuery(host)) return;
  clearTimeout(state.timer);
  state.timer = setTimeout(
    () => applyTypedQuery(host),
    host.queryDebounceMs ?? DEFAULT_DEBOUNCE,
  );
}

/** Makes `query` and `queryMode` reload the board when the app sets them. */
export function setQueryControl(host: KanbanHost): void {
  for (const name of ['query', 'queryMode'] as const) {
    let value: unknown = host[name];
    Object.defineProperty(host, name, {
      configurable: true,
      get: () => value,
      set: (next: unknown) => {
        value = next;
        const search = getServerQuery(host)?.search;
        if (name === 'query' && getServerQuery(host)) {
          host.searchText = search ?? '';
          getState(host).typed = getTyped(host);
        }
        handleQueryReload(host);
        host.requestUpdate();
      },
    });
  }
}
