/** Back to the configured defaults, all parts or some (F10). */
import type { Core } from './api-core.js';
import { getPicked, PARTS } from './api-parts.js';
import type { Snapshot } from './api-snapshot.js';
import type { WarPropertyStatePart } from './api-types.js';
import { getRegion } from './binding.js';
import { getState } from './grid-state.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** How the grid was configured when the API was made. */
const getInitial = (grid: WarPropertyGrid) => ({
  nameWidth: grid.nameWidth,
  search: grid.search,
  sorting: grid.sorting,
  sortMode: grid.sortMode,
  searchOptions: grid.searchOptions,
});

function applyDefaults(
  core: Core,
  initial: ReturnType<typeof getInitial>,
  part: WarPropertyStatePart,
): void {
  const { grid } = core;
  const state = getState(grid);
  if (part === 'expandedCategories') {
    state.open.clear();
    state.closed.clear();
    // `expanded` of the descriptors applies again.
    state.initial.clear();
  }
  if (part === 'splitterWidth') grid.nameWidth = initial.nameWidth;
  if (part === 'searchText') {
    grid.search = initial.search;
    grid.searchOptions = initial.searchOptions;
  }
  if (part === 'sortMode') {
    grid.sorting = initial.sorting;
    grid.sortMode = initial.sortMode;
  }
  const scroller = core.scroller();
  if (part === 'scroll' && scroller) scroller.scrollTop = 0;
}

/** Makes `resetState`, with the defaults of now. */
export function createReset(core: Core, snapshot: Snapshot) {
  const { grid } = core;
  const initial = getInitial(grid);
  return function resetState(parts: readonly WarPropertyStatePart[] = PARTS) {
    core.source = 'api';
    for (const part of parts) applyDefaults(core, initial, part);
    const { defaultState } = core.options;
    if (defaultState)
      snapshot.applyState(getPicked({ ...defaultState, version: 1 }, parts));
    grid.requestUpdate();
    core.emitter.emit('stateReset', { parts, source: 'api' });
    grid.dispatchEvent(
      new CustomEvent('war-state-reset', {
        detail: { parts },
        bubbles: true,
      }),
    );
    getRegion(grid).announce(core.context().text('propertyGridLayoutReset'));
  };
}
