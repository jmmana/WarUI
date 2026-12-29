/** `getState`, `setState`, persistence and reset, put together (F02-F11). */
import type { Core } from './api-core.js';
import { createNotifier } from './api-notify.js';
import { createPersistence } from './api-persist.js';
import { createReset } from './api-reset.js';
import { createSnapshot } from './api-snapshot.js';
import { applyLimits } from './api-splitter.js';
import type { WarPropertyStatePart } from './api-types.js';

/** Grid events that are passed on under the names of the API. */
function createRelays(core: Core, flush: () => void): () => void {
  const { grid, emitter } = core;
  const onSplit = () => {
    applyLimits(core);
    emitter.emit('splitterChange', { splitterWidth: grid.nameWidth });
    // The pointer was released, or a key was pressed: save now.
    queueMicrotask(() => void grid.updateComplete.then(flush));
  };
  const onSort = (event: Event) => {
    const { newMode, source } = (
      event as CustomEvent<{ newMode: string; source: string }>
    ).detail;
    emitter.emit('sortChange', { sortMode: newMode, source });
  };
  const onScroll = () => grid.requestUpdate();
  grid.addEventListener('war-name-width-change', onSplit);
  grid.addEventListener('war-sort-mode-change', onSort);
  grid.renderRoot.addEventListener('scroll', onScroll, true);
  return () => {
    grid.removeEventListener('war-name-width-change', onSplit);
    grid.removeEventListener('war-sort-mode-change', onSort);
    grid.renderRoot.removeEventListener('scroll', onScroll, true);
  };
}

interface Parts {
  readonly core: Core;
  readonly snapshot: ReturnType<typeof createSnapshot>;
  readonly persistence: ReturnType<typeof createPersistence>;
  readonly notifier: ReturnType<typeof createNotifier>;
}

/** Looks at the state after each draw, and saves what is left at the end. */
function handleDraws({ core, snapshot, persistence, notifier }: Parts): void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const release = createRelays(core, () => {
    notifier.check();
    persistence.flush();
  });
  // A hidden grid gets its width when it is shown.
  const observer =
    globalThis.ResizeObserver &&
    new ResizeObserver(() => snapshot.handleWaiting());
  observer?.observe(core.grid);
  core.add({
    drawn: () => {
      snapshot.handleWaiting();
      if (core.isReady()) persistence.handleReady();
      clearTimeout(timer);
      // After the rows, the scroll and the widths are in the page.
      timer = setTimeout(notifier.check);
    },
    destroyed: () => {
      clearTimeout(timer);
      // A change made just before is saved too.
      notifier.check();
      notifier.stop();
      persistence.flush();
      observer?.disconnect();
      release();
    },
  });
}

/** The state methods of the API. */
export function createState(core: Core) {
  const snapshot = createSnapshot(core);
  const reset = createReset(core, snapshot);
  const persistence = createPersistence(core, snapshot);
  const notifier = createNotifier(core, snapshot, persistence.schedule);
  handleDraws({ core, snapshot, persistence, notifier });
  if (core.isReady()) notifier.reset();
  if (core.options.persistState) void persistence.loadState();
  core.grid.requestUpdate();
  return {
    getState: snapshot.getState,
    /** Takes a whole or partial snapshot; `merge: false` replaces. */
    async setState(
      state: unknown,
      { merge = true }: { readonly merge?: boolean } = {},
    ): Promise<boolean> {
      core.source = 'api';
      core.nested ||= core.emitting;
      if (!merge) reset();
      const taken = snapshot.applyState(state, merge);
      await core.draw();
      return taken;
    },
    saveState: persistence.saveState,
    loadState: persistence.loadState,
    clearState: persistence.clearState,
    async resetState(parts?: readonly WarPropertyStatePart[]): Promise<void> {
      reset(parts);
      await core.draw();
    },
    restoreScroll: snapshot.restoreScroll,
    setSortMode: snapshot.setSortMode,
    registerSortComparator: snapshot.registerSortComparator,
    clearSearch(): void {
      core.source = 'api';
      core.grid.search = '';
    },
  };
}
