/** `stateChange`: which parts changed, and who changed them (F11). */
import type { Core } from './api-core.js';
import { getChangedParts } from './api-parts.js';
import type { Snapshot } from './api-snapshot.js';
import type { WarPropertyApiState, WarPropertyStatePart } from './api-types.js';
import { devWarn } from '../../base/dev-warn.js';
import { getState } from './grid-state.js';

const WAIT = 100;
/** How deep a `setState` inside a `stateChange` handler may go. */
const DEPTH = 5;

/** What may change a state, read without building any row. */
function getStamp({ grid, scroller }: Core): string {
  const { view, groupByCategory, sortMode, sorting, search } = grid;
  const { closed, open } = getState(grid);
  return JSON.stringify([
    [view, groupByCategory, sortMode, grid.categoryOrder, grid.searchOptions],
    [sorting?.direction, sorting?.categoryMode, sorting?.pinned],
    [grid.nameWidth, search, scroller()?.scrollTop ?? 0],
    [...closed],
    [...open],
    Boolean(sorting?.comparator),
  ]);
}

export function createNotifier(
  core: Core,
  snapshot: Snapshot,
  changed: (parts: readonly WarPropertyStatePart[]) => void,
) {
  let stamp = '';
  let last: WarPropertyApiState | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let waiting = new Set<WarPropertyStatePart>();
  let waitingSource = 'user';
  /** `setState` calls made from the handlers, one after another. */
  let loops = 0;

  function emit(): void {
    clearTimeout(timer);
    timer = undefined;
    const changedParts = [...waiting];
    waiting = new Set();
    if (!changedParts.length) return;
    loops = core.nested ? loops + 1 : 0;
    core.nested = false;
    if (loops >= DEPTH) {
      loops = 0;
      devWarn(core.grid.localName, 'stateChange: a handler loops on setState.');
      return;
    }
    const state = snapshot.getState() as never;
    const source = waitingSource;
    const detail = { changedParts, state, source };
    core.emitting = true;
    core.emitter.emit('stateChange', detail);
    core.grid.dispatchEvent(
      new CustomEvent('war-state-change', { detail, bubbles: true }),
    );
    if (changedParts.includes('searchText'))
      core.emitter.emit('searchChange', {
        searchText: core.grid.search,
        source,
      });
    core.emitting = false;
  }

  /** Compares with what was seen; dragging and scrolling are throttled. */
  function check(): void {
    if (!core.isReady()) return;
    const next = getStamp(core);
    const source = core.source;
    core.source = 'user';
    if (next === stamp) return;
    stamp = next;
    // The first look is what everything is compared with.
    if (!last) return reset();
    const state = snapshot.getState();
    const parts = getChangedParts(last, state);
    last = state;
    if (!parts.length) return;
    parts.forEach((part) => waiting.add(part));
    waitingSource = source;
    changed(parts);
    const isStream = parts.every(
      (part) => part === 'scroll' || part === 'splitterWidth',
    );
    if (!isStream || source !== 'user') emit();
    else timer ??= setTimeout(emit, WAIT);
  }

  /** What is there now counts as seen. */
  function reset(): void {
    stamp = getStamp(core);
    last = snapshot.getState();
  }

  return { check, reset, stop: emit };
}
