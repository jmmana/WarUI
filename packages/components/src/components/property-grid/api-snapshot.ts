/** Reading and writing the whole view, with the parts the grid lacks. */
import type { Core } from './api-core.js';
import { getScroll, applyScroll } from './api-scroll.js';
import { getPercent, getSplitter } from './api-splitter.js';
import { getPicked, getParts } from './api-parts.js';
import { devWarn } from '../../base/dev-warn.js';
import { applySortLayout } from './sort-mode.js';
import type {
  WarPropertyApiState,
  WarPropertyPartFilter,
} from './api-types.js';
import type {
  WarPropertySortModeName,
  WarPropertySorting,
} from './sort-types.js';
import { applyViewState, getViewState } from './view-state.js';

type Comparator = WarPropertySorting['comparator'];

interface View {
  readonly core: Core;
  readonly comparators: Map<string, Comparator>;
  /** A width in pixels that waits for the grid to be shown. */
  width?: WarPropertyApiState | undefined;
  unscrolled: boolean;
  /** The position last asked for. */
  position?: WarPropertyApiState['scroll'];
}

const MODES = new Set(
  'declaration ordered alphabetical custom categorized categorizedAlphabetical categorizedCustom'.split(
    ' ',
  ),
);

function getCustomName(
  { core, comparators }: View,
  mode: string | undefined,
): string | undefined {
  const used = core.grid.sorting?.comparator;
  if (mode !== 'custom' || !used) return mode;
  return [...comparators].find(([, fn]) => fn === used)?.[0] ?? mode;
}

/** A copy of the view; no property values are in it. */
function getSnapshot(
  view: View,
  filter: WarPropertyPartFilter = {},
): WarPropertyApiState {
  const { core } = view;
  const { categoryExpanded, sortMode, ...rest } = getViewState(core.context());
  const { searchOptions } = core.grid;
  return getPicked(
    {
      ...rest,
      ...getSplitter(core),
      sortMode: getCustomName(view, sortMode)!,
      ...(searchOptions && { searchOptions: { ...searchOptions } }),
      scroll: getScroll(core),
    },
    getParts(filter),
  );
}

/** The grid mode that shows `name`; `categorized` for one nobody has. */
function applyComparator(
  { core, comparators }: View,
  name: string,
): WarPropertySortModeName {
  if (MODES.has(name)) return name as WarPropertySortModeName;
  const comparator = comparators.get(name);
  if (!comparator) {
    devWarn(core.grid.localName, `No sort comparator is named "${name}".`);
    return 'categorized';
  }
  core.grid.sorting = { ...core.grid.sorting, comparator };
  return 'custom';
}

/** The percent to set, or keeps the width until it can be measured. */
function resolveWidth(view: View, state: WarPropertyApiState) {
  const percent = getPercent(view.core, state);
  view.width =
    percent === undefined && state.splitterWidth !== undefined
      ? state
      : undefined;
  return percent;
}

/** Goes back to `scroll`, else to the one applied last. */
async function applyPosition(
  view: View,
  scroll = view.position,
): Promise<void> {
  const { core } = view;
  if (!Number.isFinite(scroll?.top)) return;
  view.position = scroll;
  // Before the first rows there is nothing to scroll yet.
  view.unscrolled = !core.isReady();
  if (view.unscrolled) return;
  await core.grid.updateComplete;
  await applyScroll(core, scroll!);
}

/** Applies a whole or partial state; false when it is not one. */
function applyState(view: View, state: unknown, merge = true): boolean {
  const { core } = view;
  if (typeof state !== 'object' || !state || Array.isArray(state)) return false;
  const { splitterUnit, splitterWidth, searchOptions, scroll, ...rest } =
    state as WarPropertyApiState;
  if (rest.version !== 1) return false;
  const percent = resolveWidth(view, {
    version: 1,
    ...(splitterWidth !== undefined && { splitterWidth }),
    ...(splitterUnit && { splitterUnit }),
  });
  if (typeof searchOptions === 'object')
    core.grid.searchOptions = searchOptions;
  else if (!merge) core.grid.searchOptions = undefined;
  const { sortMode, ...others } = rest;
  const mode =
    typeof sortMode === 'string' ? applyComparator(view, sortMode) : undefined;
  const taken = applyViewState(
    core.context(),
    {
      ...others,
      ...(mode && { sortMode: mode }),
      ...(percent !== undefined && { splitterWidth: percent }),
    },
    { merge },
  );
  if (scroll) void applyPosition(view, scroll);
  return taken;
}

/** Applies what waited for the rows, or for the hidden grid to show. */
function handleWaiting(view: View): void {
  const { core, width } = view;
  if (view.unscrolled && core.isReady()) void applyPosition(view);
  if (!width) return;
  const percent = resolveWidth(view, width);
  if (percent !== undefined) core.grid.nameWidth = Math.round(percent);
}

/** Reads and applies the view. */
export function createSnapshot(core: Core) {
  const view: View = {
    core,
    comparators: new Map(Object.entries(core.options.sortComparators ?? {})),
    unscrolled: false,
  };
  return {
    getState: (filter?: WarPropertyPartFilter) => getSnapshot(view, filter),
    applyState: (state: unknown, merge?: boolean) =>
      applyState(view, state, merge),
    /** Takes a registered comparator by name (F04). */
    setSortMode: (name: string): void => {
      applySortLayout(core.grid, applyComparator(view, name));
      core.grid.requestUpdate();
    },
    registerSortComparator: (
      name: string,
      comparator: Comparator,
    ): (() => void) => {
      view.comparators.set(name, comparator);
      return () => void view.comparators.delete(name);
    },
    handleWaiting: () => handleWaiting(view),
    restoreScroll: (scroll?: WarPropertyApiState['scroll']) =>
      applyPosition(view, scroll),
  };
}

export type Snapshot = ReturnType<typeof createSnapshot>;
