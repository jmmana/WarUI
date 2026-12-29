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

const MODES = new Set(
  'declaration ordered alphabetical custom categorized categorizedAlphabetical categorizedCustom'.split(
    ' ',
  ),
);

export function createSnapshot(core: Core) {
  const comparators = new Map<string, Comparator>(
    Object.entries(core.options.sortComparators ?? {}),
  );
  /** A width in pixels that waits for the grid to be shown. */
  let waiting: WarPropertyApiState | undefined;

  const getCustomName = (mode: string | undefined): string | undefined => {
    const used = core.grid.sorting?.comparator;
    if (mode !== 'custom' || !used) return mode;
    return [...comparators].find(([, fn]) => fn === used)?.[0] ?? mode;
  };

  let unscrolled = false;
  /** The position last asked for. */
  let position: WarPropertyApiState['scroll'];

  /** Goes back to `scroll`, else to the one applied last. */
  async function restoreScroll(scroll = position): Promise<void> {
    if (!Number.isFinite(scroll?.top)) return;
    position = scroll;
    // Before the first rows there is nothing to scroll yet.
    unscrolled = !core.isReady();
    if (unscrolled) return;
    await core.grid.updateComplete;
    await applyScroll(core, scroll!);
  }

  /** A copy of the view; no property values are in it. */
  function getState(filter: WarPropertyPartFilter = {}): WarPropertyApiState {
    const { categoryExpanded, sortMode, ...view } = getViewState(
      core.context(),
    );
    const { searchOptions } = core.grid;
    return getPicked(
      {
        ...view,
        ...getSplitter(core),
        sortMode: getCustomName(sortMode)!,
        ...(searchOptions && { searchOptions: { ...searchOptions } }),
        scroll: getScroll(core),
      },
      getParts(filter),
    );
  }

  /** The grid mode that shows `name`; `categorized` for one nobody has. */
  function applyComparator(name: string): WarPropertySortModeName {
    if (MODES.has(name)) return name as WarPropertySortModeName;
    const comparator = comparators.get(name);
    if (!comparator) {
      devWarn(core.grid.localName, `No sort comparator is named "${name}".`);
      return 'categorized';
    }
    core.grid.sorting = { ...core.grid.sorting, comparator };
    return 'custom';
  }

  function applyWidth(state: WarPropertyApiState): number | undefined {
    const percent = getPercent(core, state);
    waiting =
      percent === undefined && state.splitterWidth !== undefined
        ? state
        : undefined;
    return percent;
  }

  /** Applies a whole or partial state; false when it is not one. */
  function applyState(state: unknown, merge = true): boolean {
    if (typeof state !== 'object' || !state || Array.isArray(state))
      return false;
    const { splitterUnit, searchOptions, scroll, sortMode, ...rest } =
      state as WarPropertyApiState;
    if (rest.version !== 1) return false;
    const percent = applyWidth({
      ...rest,
      splitterUnit,
    } as WarPropertyApiState);
    const { splitterWidth: _, ...view } = rest;
    if (typeof searchOptions === 'object')
      core.grid.searchOptions = searchOptions;
    else if (!merge) core.grid.searchOptions = undefined;
    const mode =
      typeof sortMode === 'string' ? applyComparator(sortMode) : undefined;
    const taken = applyViewState(
      core.context(),
      {
        ...view,
        ...(mode && { sortMode: mode }),
        ...(percent !== undefined && { splitterWidth: percent }),
      },
      { merge },
    );
    void restoreScroll(scroll ?? { top: Number.NaN });
    return taken;
  }

  /** Takes a registered comparator by name (F04). */
  function setSortMode(name: string): void {
    applySortLayout(core.grid, applyComparator(name));
    core.grid.requestUpdate();
  }

  function registerSortComparator(
    name: string,
    comparator: Comparator,
  ): () => void {
    comparators.set(name, comparator);
    return () => void comparators.delete(name);
  }

  /** Applies what waited for the rows, or for the hidden grid to show. */
  function handleWaiting(): void {
    if (unscrolled && core.isReady()) void restoreScroll();
    if (!waiting) return;
    const percent = applyWidth(waiting);
    if (percent !== undefined) core.grid.nameWidth = Math.round(percent);
  }

  return {
    getState,
    applyState,
    setSortMode,
    registerSortComparator,
    handleWaiting,
    restoreScroll,
  };
}

export type Snapshot = ReturnType<typeof createSnapshot>;
