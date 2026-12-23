import { type WarDataListCoreState, str } from './framework-instance.js';

export interface WarDataListUrlSyncOptions {
  keys?: readonly ('sort' | 'filter' | 'page' | 'selection')[];
  prefix?: string;
  mode?: 'push' | 'replace';
}


export type WarDataListUrlState = Partial<
  Pick<WarDataListCoreState, 'filter' | 'page'> & {
    sort: string;
    selection: string[];
  }
>;


export function serializeListState(
  state: WarDataListUrlState,
  options: WarDataListUrlSyncOptions = {},
): string {
  const prefix = options.prefix ?? '';
  const keys = options.keys ?? ['sort', 'filter', 'page', 'selection'];
  const params = new URLSearchParams();
  for (const name of keys) {
    const value = state[name];
    if (
      value === undefined ||
      value === '' ||
      (Array.isArray(value) && !value.length)
    )
      continue;
    params.set(
      prefix + name,
      Array.isArray(value) ? value.join(',') : String(value),
    );
  }
  return params.toString();
}


export function parseListState(
  query: string,
  options: WarDataListUrlSyncOptions = {},
): WarDataListUrlState {
  const prefix = options.prefix ?? '';
  const keys = options.keys ?? ['sort', 'filter', 'page', 'selection'];
  const params = new URLSearchParams(query);
  const out: WarDataListUrlState = {};
  for (const name of keys) {
    const raw = params.get(prefix + name);
    if (raw === null) continue;
    if (name === 'page') {
      const page = Number(raw);
      if (Number.isInteger(page) && page >= 1) out.page = page;
    } else if (name === 'selection')
      out.selection = raw.split(',').filter(Boolean);
    else if (name === 'sort') out.sort = raw;
    else out.filter = raw;
  }
  return out;
}


export interface WarDataListHistoryLike {
  push(query: string): void;
  replace(query: string): void;
}


/** Router adapter: debounces typing into one history entry (F14). */
export function createHistoryAdapter(
  history: WarDataListHistoryLike,
  options: WarDataListUrlSyncOptions & {
    debounceMs?: number;
    schedule?: (run: () => void, ms: number) => unknown;
    cancel?: (handle: unknown) => void;
  } = {},
) {
  const schedule = options.schedule ?? ((run, ms) => setTimeout(run, ms));
  const cancel =
    options.cancel ??
    ((handle) => clearTimeout(handle as ReturnType<typeof setTimeout>));
  let pending: unknown;
  let last = '';
  const write = (state: WarDataListUrlState, force: boolean) => {
    const query = serializeListState(state, options);
    if (query === last && !force) return;
    last = query;
    if (options.mode === 'replace') history.replace(query);
    else history.push(query);
  };
  return {
    update(state: WarDataListUrlState, immediate = true) {
      if (pending !== undefined) cancel(pending);
      pending = undefined;
      if (immediate || !options.debounceMs) write(state, false);
      else
        pending = schedule(() => {
          pending = undefined;
          write(state, false);
        }, options.debounceMs);
    },
    read: (query: string) => parseListState(query, options),
  };
}


/** Server-safe markup: items and ARIA roles exist before any script runs (F15). */
export function renderListToString(
  items: readonly Record<string, unknown>[],
  options: {
    textField?: string;
    itemKey?: string;
    idPrefix?: string;
    selectable?: boolean;
  } = {},
): string {
  const text = options.textField ?? 'name';
  const key = options.itemKey ?? 'id';
  const prefix = options.idPrefix ?? 'war-dl';
  const escape = (value: unknown) =>
    String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const role = options.selectable ? 'listbox' : 'list';
  const itemRole = options.selectable ? 'option' : 'listitem';
  const rows = items
    .map(
      (item, i) =>
        `<li role="${itemRole}" id="${escape(`${prefix}-${str(item[key] ?? i)}`)}">${escape(item[text] ?? '')}</li>`,
    )
    .join('');
  return `<ul role="${role}" id="${escape(prefix)}">${rows}</ul>`;
}


export interface WarDataListSnapshot {
  version: 1;
  takenAt: number;
  state: { items: readonly Record<string, unknown>[]; query: string };
}


export function serializeSnapshot(
  items: readonly Record<string, unknown>[],
  state: WarDataListUrlState,
  now = Date.now(),
): string {
  return JSON.stringify({
    version: 1,
    takenAt: now,
    state: { items, query: serializeListState(state) },
  } satisfies WarDataListSnapshot);
}


export function restoreSnapshot(
  json: string,
  staleTimeMs = 0,
  now = Date.now(),
):
  | {
      items: readonly Record<string, unknown>[];
      state: WarDataListUrlState;
      stale: boolean;
    }
  | undefined {
  try {
    const parsed = JSON.parse(json) as Partial<WarDataListSnapshot>;
    if (parsed.version !== 1 || !parsed.state) return undefined;
    return {
      items: parsed.state.items,
      state: parseListState(parsed.state.query),
      stale: staleTimeMs > 0 && now - (parsed.takenAt ?? 0) > staleTimeMs,
    };
  } catch {
    return undefined;
  }
}


export interface WarDataListStoreBinding<S> {
  dispatch(action: { type: string; payload?: unknown }): void;
  undo(): boolean;
  redo(): boolean;
  getState(): S;
  readonly log: readonly { type: string; payload?: unknown }[];
}


/** Connects the list to any reducer-style store with undo/redo (F17). */
export function createStoreBinding<S>(
  initial: S,
  reducer: (state: S, action: { type: string; payload?: unknown }) => S,
  onChange?: (state: S, reason: 'store') => void,
): WarDataListStoreBinding<S> {
  const past: S[] = [];
  let future: S[] = [];
  let state = initial;
  const log: { type: string; payload?: unknown }[] = [];
  return {
    log,
    getState: () => state,
    dispatch(action) {
      past.push(state);
      future = [];
      state = reducer(state, action);
      log.push(action);
      onChange?.(state, 'store');
    },
    undo() {
      const previous = past.pop();
      if (previous === undefined) return false;
      future.push(state);
      state = previous;
      onChange?.(state, 'store');
      return true;
    },
    redo() {
      const next = future.pop();
      if (next === undefined) return false;
      past.push(state);
      state = next;
      onChange?.(state, 'store');
      return true;
    },
  };
}
