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

interface Watch {
  readonly core: Core;
  readonly snapshot: Snapshot;
  stamp: string;
  last?: WarPropertyApiState | undefined;
  timer?: ReturnType<typeof setTimeout> | undefined;
  waiting: Set<WarPropertyStatePart>;
  source: string;
  /** `setState` calls made from the handlers, one after another. */
  loops: number;
}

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

/** True when the handlers keep calling `setState`. */
function isLooping(watch: Watch): boolean {
  const { core } = watch;
  watch.loops = core.nested ? watch.loops + 1 : 0;
  core.nested = false;
  if (watch.loops < DEPTH) return false;
  watch.loops = 0;
  devWarn(core.grid.localName, 'stateChange: a handler loops on setState.');
  return true;
}

function emit(watch: Watch): void {
  const { core, snapshot, source } = watch;
  clearTimeout(watch.timer);
  watch.timer = undefined;
  const changedParts = [...watch.waiting];
  watch.waiting = new Set();
  if (!changedParts.length || isLooping(watch)) return;
  const state = snapshot.getState() as never;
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

/** What is there now counts as seen. */
function setSeen(watch: Watch): void {
  watch.stamp = getStamp(watch.core);
  watch.last = watch.snapshot.getState();
}

/** Compares with what was seen; dragging and scrolling are throttled. */
function handleCheck(
  watch: Watch,
  changed: (parts: readonly WarPropertyStatePart[]) => void,
): void {
  const { core, last } = watch;
  if (!core.isReady()) return;
  const next = getStamp(core);
  const source = core.source;
  core.source = 'user';
  if (next === watch.stamp) return;
  // The first look is what everything is compared with.
  if (!last) return setSeen(watch);
  watch.stamp = next;
  const state = watch.snapshot.getState();
  const parts = getChangedParts(last, state);
  watch.last = state;
  if (!parts.length) return;
  parts.forEach((part) => watch.waiting.add(part));
  watch.source = source;
  changed(parts);
  const isStream = parts.every(
    (part) => part === 'scroll' || part === 'splitterWidth',
  );
  if (!isStream || source !== 'user') emit(watch);
  else watch.timer ??= setTimeout(() => emit(watch), WAIT);
}

/** Tells what changed since the last look. */
export function createNotifier(
  core: Core,
  snapshot: Snapshot,
  changed: (parts: readonly WarPropertyStatePart[]) => void,
) {
  const watch: Watch = {
    core,
    snapshot,
    stamp: '',
    waiting: new Set(),
    source: 'user',
    loops: 0,
  };
  return {
    check: () => handleCheck(watch, changed),
    reset: () => setSeen(watch),
    stop: () => emit(watch),
  };
}
