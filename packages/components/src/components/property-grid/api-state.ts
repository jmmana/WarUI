/** `getState`, `setState`, persistence and reset, put together (F02-F11). */
import type { Core } from './api-core.js';
import { createNotifier } from './api-notify.js';
import { createPersistence, createReset } from './api-persist.js';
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
    const { newMode, source } = (event as CustomEvent).detail;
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

export function createState(core: Core) {
  const snapshot = createSnapshot(core);
  const reset = createReset(core, snapshot);
  const persistence = createPersistence(core, snapshot);
  const notifier = createNotifier(core, snapshot, persistence.schedule);
  let started = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const release = createRelays(core, persistence.flush);

  function start(): void {
    if (started) return;
    started = true;
    notifier.reset();
    if (core.options.persistState) void persistence.loadState();
  }

  core.add({
    drawn: () => {
      snapshot.handleWaitingWidth();
      clearTimeout(timer);
      // After the rows, the scroll and the widths are in the page.
      timer = setTimeout(notifier.check);
    },
    destroyed: () => {
      persistence.flush();
      release();
    },
  });
  start();
  core.grid.requestUpdate();

  return {
    getState: snapshot.getState,
    /** Takes a whole or partial snapshot; `merge: false` replaces. */
    async setState(
      state: unknown,
      { merge = true }: { readonly merge?: boolean } = {},
    ): Promise<boolean> {
      core.source = 'api';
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
