/** `getState`, `setState` and `sorting.persistState`: the view, saved. */
import { devWarn } from '../../base/dev-warn.js';
import type { GridContext } from './features/grid.js';
import { getState } from './grid-state.js';
import { getHostDescriptors } from './host-descriptors.js';
import { createRows } from './property-rows.js';
import { applySortLayout, getSortModeName } from './sort-mode.js';
import type { WarPropertySorting, WarPropertySortState } from './sort-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** The key each host was restored from, and what was written last. */
const stored = new WeakMap<
  WarPropertyGrid,
  { key: string; seen: string; text: string }
>();

/** What a saved state is made of, read without building any row. */
function getStamp({ host }: GridContext): string {
  const { view, groupByCategory, sortMode, categoryOrder, sorting } = host;
  return JSON.stringify([
    [view, groupByCategory, sortMode, categoryOrder],
    [sorting?.direction, sorting?.categoryMode, sorting?.pinned],
    [...getState(host).closed],
  ]);
}

/** Each heading by name; true while it is open. */
function getExpanded(context: GridContext): Record<string, boolean> {
  const state = getState(context.host);
  const closed = [...state.closed]
    .filter((id) => id.startsWith('category:'))
    .map((id) => [id.slice('category:'.length), false] as const);
  const open = createRows({ ...context, state, all: true })
    .filter((row) => row.kind === 'category')
    .map((row) => [row.name, !state.closed.has(row.id)] as const);
  return Object.fromEntries([...closed, ...open]);
}

/** `categoryMode`, else how the headings are ordered without one. */
function getCategorySortMode({
  host,
}: GridContext): 'alphabetical' | 'firstAppearance' {
  const byName = Boolean(host.categoryOrder || getHostDescriptors(host).keys);
  return (
    host.sorting?.categoryMode ?? (byName ? 'alphabetical' : 'firstAppearance')
  );
}

/** The mode, direction, category order, pins and open headings. */
export function getSortState(context: GridContext): WarPropertySortState {
  const { host } = context;
  const { direction, pinned } = host.sorting ?? {};
  return {
    version: 1,
    sortMode: getSortModeName(host),
    sortDirection: direction ?? 'asc',
    categorySortMode: getCategorySortMode(context),
    pinned: [...(pinned ?? [])],
    categoryExpanded: getExpanded(context),
  };
}

/** The names that are still properties; all of them before there are any. */
function getKnownKeys(context: GridContext, keys: unknown): string[] {
  const list = Array.isArray(keys)
    ? keys.filter((key) => typeof key === 'string')
    : [];
  const state = getState(context.host);
  if (!state.targets.length) return list;
  const here = new Set(
    createRows({ ...context, state, all: true }).flatMap((row) =>
      row.kind === 'property' && row.path.length === 1 ? [row.path[0]!] : [],
    ),
  );
  return list.filter((key) => here.has(key));
}

/** The part of a saved state that goes into `sorting`. */
function getSavedSorting(
  context: GridContext,
  saved: Partial<WarPropertySortState>,
): WarPropertySorting {
  const { sortDirection, categorySortMode, pinned } = saved;
  return {
    ...context.host.sorting,
    ...((sortDirection === 'asc' || sortDirection === 'desc') && {
      direction: sortDirection,
    }),
    ...((categorySortMode === 'alphabetical' ||
      categorySortMode === 'firstAppearance') && {
      categoryMode: categorySortMode,
    }),
    ...(pinned && { pinned: getKnownKeys(context, pinned) }),
  };
}

/** The headings the properties may go under, in any view. */
function getCategoryNames(context: GridContext): ReadonlySet<string> {
  const state = getState(context.host);
  const rows = createRows({ ...context, state, all: true });
  return new Set([
    context.text('propertyGridOther'),
    context.text('propertyGridPinned'),
    context.host.defaultCategory ?? '',
    ...rows.flatMap((row) =>
      row.kind === 'category'
        ? [row.name]
        : [row.descriptor.category ?? '', row.descriptor.categoryKey ?? ''],
    ),
  ]);
}

function applyExpanded(context: GridContext, expanded: unknown): void {
  if (typeof expanded !== 'object' || !expanded) return;
  const { closed } = getState(context.host);
  const known = getCategoryNames(context);
  for (const [name, open] of Object.entries(expanded))
    if (open !== false) closed.delete(`category:${name}`);
    else if (known.has(name)) closed.add(`category:${name}`);
}

/** Takes a saved state; `read` is what `war-state-restored` carries. */
export function applySortState(
  context: GridContext,
  saved: unknown,
  read: (context: GridContext) => WarPropertySortState = getSortState,
): boolean {
  const { host } = context;
  if (typeof saved !== 'object' || !saved || Array.isArray(saved)) return false;
  const state = saved as Partial<WarPropertySortState>;
  if (state.version !== 1) return false;
  if (state.sortMode) applySortLayout(host, state.sortMode);
  host.sorting = getSavedSorting(context, state);
  applyExpanded(context, state.categoryExpanded);
  host.requestUpdate();
  const restored = { state: read(context) };
  queueMicrotask(() => context.emit('state-restored', restored));
  return true;
}

/** `persistKey`, while `persistState` is on. */
function getStorageKey(host: WarPropertyGrid): string | undefined {
  const { persistState, persistKey } = host.sorting ?? {};
  if (!persistState) return undefined;
  if (!persistKey)
    devWarn(host.localName, 'sorting.persistState needs a persistKey.');
  return persistKey;
}

/** The saved text of `key`; a text that is not JSON is thrown away. */
function loadSaved(host: WarPropertyGrid, key: string): unknown {
  try {
    const text = localStorage.getItem(key);
    if (text === null) return undefined;
    try {
      return JSON.parse(text) as unknown;
    } catch {
      devWarn(host.localName, `The state saved as "${key}" is not JSON.`);
      localStorage.removeItem(key);
    }
  } catch {
    devWarn(host.localName, 'localStorage cannot be read.');
  }
  return undefined;
}

/** Restores once, as soon as there is something to restore it on. */
export function handleStoredState(context: GridContext): void {
  const { host } = context;
  const key = getStorageKey(host);
  if (!key || stored.get(host)?.key === key) return;
  if (!getState(host).targets.length) return;
  stored.set(host, { key, seen: '', text: '' });
  const saved = loadSaved(host, key);
  if (saved !== undefined) applySortState(context, saved);
}

/** Writes the state when it changed. */
export function handleStateSave(context: GridContext): void {
  const { host } = context;
  const last = stored.get(host);
  if (!last || getStorageKey(host) !== last.key) return;
  const stamp = getStamp(context);
  if (stamp === last.seen) return;
  last.seen = stamp;
  const text = JSON.stringify(getSortState(context));
  if (text === last.text) return;
  last.text = text;
  try {
    localStorage.setItem(last.key, text);
  } catch {
    devWarn(host.localName, 'localStorage cannot be written.');
  }
}
