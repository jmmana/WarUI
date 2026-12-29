/** `getState` and `setState`: the whole view, also before the first rows. */
import { devWarn } from '../../base/dev-warn.js';
import type { GridContext } from './features/grid.js';
import { getState } from './grid-state.js';
import { formatPath, parsePath } from './object-path.js';
import { createRows } from './property-rows.js';
import { applySortState, getSortState } from './sort-state.js';
import type {
  WarPropertyGridState,
  WarPropertySetStateOptions,
} from './view-state-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** What `replace` puts where the state says nothing. */
const DEFAULTS = {
  version: 1,
  sortMode: 'declaration',
  sortDirection: 'asc',
  pinned: [],
  categoryExpanded: {},
  expandedPaths: [],
  splitterWidth: 40,
  searchText: '',
  scroll: { top: 0 },
} as const;

const KEYS = new Set([
  ...Object.keys(DEFAULTS),
  'categorySortMode',
  'expandedCategories',
]);

const isStrings = (value: unknown): boolean =>
  Array.isArray(value) && value.every((one) => typeof one === 'string');

/** How each key of its own must look. */
const CHECKS: Record<string, (value: unknown) => boolean> = {
  expandedCategories: isStrings,
  expandedPaths: isStrings,
  splitterWidth: (value) => Number.isFinite(value),
  searchText: (value) => typeof value === 'string',
  scroll: (value) =>
    Number.isFinite((value as { top?: unknown } | null)?.top),
};

/** States set before there were rows to set them on. */
const waiting = new WeakMap<WarPropertyGrid, WarPropertyGridState>();

const getScroller = (host: WarPropertyGrid) =>
  host.shadowRoot?.querySelector<HTMLElement>('.scroller');

/** The paths behind the ids of the open objects. */
const getOpenPaths = ({ host }: GridContext): string[] =>
  [...getState(host).open].map((id) =>
    formatPath(JSON.parse(id) as string[], host.pathSyntax),
  );

/** A copy of the view, safe to keep and to turn into JSON. */
export function getViewState(context: GridContext): WarPropertyGridState {
  const { host } = context;
  const sorted = getSortState(context);
  return {
    ...sorted,
    expandedCategories: Object.entries(sorted.categoryExpanded ?? {})
      .filter(([, open]) => open)
      .map(([name]) => name),
    expandedPaths: getOpenPaths(context),
    splitterWidth: host.nameWidth,
    searchText: host.search,
    scroll: { top: getScroller(host)?.scrollTop ?? 0 },
  };
}

/** Leaves out what cannot be taken, and says so. */
function getUsable(
  { host }: GridContext,
  saved: object,
): Partial<WarPropertyGridState> {
  return Object.fromEntries(
    Object.entries(saved).filter(([key, value]) => {
      const isKnown = KEYS.has(key);
      const isUsable = isKnown && (CHECKS[key]?.(value) ?? true);
      if (!isUsable)
        devWarn(host.localName, `setState ignores "${key}": ${String(value)}`);
      return isUsable;
    }),
  );
}

/** Opens the listed objects and no other one. */
function applyOpenPaths(
  context: GridContext,
  paths: readonly string[],
): void {
  const state = getState(context.host);
  // A row already seen keeps its `expanded` default out of the way.
  for (const row of createRows({ ...context, state, all: true }))
    state.initial.add(row.id);
  state.open.clear();
  for (const path of paths) {
    const keys = parsePath(path, context.host.pathSyntax);
    if (keys) state.open.add(JSON.stringify(keys));
  }
}

/** The names that are left out of a list of open headings are closed. */
function getCategoryExpanded(
  context: GridContext,
  open: readonly string[],
): Record<string, boolean> {
  const all = Object.keys(getSortState(context).categoryExpanded ?? {});
  return Object.fromEntries(all.map((name) => [name, open.includes(name)]));
}

/** Writes what the view keeps outside the sorting. */
function applyView(
  context: GridContext,
  { expandedPaths, splitterWidth, searchText, scroll }: WarPropertyGridState,
): void {
  const { host } = context;
  if (expandedPaths) applyOpenPaths(context, expandedPaths);
  if (splitterWidth !== undefined) host.nameWidth = splitterWidth;
  if (searchText !== undefined) host.search = searchText;
  host.requestUpdate();
  if (scroll)
    void host.updateComplete.then(() => {
      const scroller = getScroller(host);
      if (scroller) scroller.scrollTop = scroll.top;
    });
}

/** Takes a state, whole or in part; false when it is not one. */
export function applyViewState(
  context: GridContext,
  saved: unknown,
  { merge = true }: WarPropertySetStateOptions = {},
): boolean {
  const { host } = context;
  if (typeof saved !== 'object' || !saved || Array.isArray(saved)) return false;
  if ((saved as WarPropertyGridState).version !== 1) return false;
  const usable = getUsable(context, saved);
  const state = (
    merge ? usable : { ...DEFAULTS, ...usable }
  ) as WarPropertyGridState;
  if (!getState(host).targets.length) {
    waiting.set(host, { ...waiting.get(host), ...state });
    return true;
  }
  const open = state.expandedCategories;
  applyView(context, state);
  applySortState(
    context,
    {
      ...state,
      ...(open && { categoryExpanded: getCategoryExpanded(context, open) }),
    },
    getViewState,
  );
  return true;
}

/** Applies what was set before the first rows. */
export function handleWaitingState(context: GridContext): void {
  const state = waiting.get(context.host);
  if (!state || !getState(context.host).targets.length) return;
  waiting.delete(context.host);
  applyViewState(context, state);
}
