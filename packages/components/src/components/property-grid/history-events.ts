/** What the host is told about the steps: `war-history-change` and the rest. */
import { getState, type Edit } from './grid-state.js';
import { createEntry } from './history-entries.js';
import { formatStep } from './history-labels.js';
import type { WarPropertyHistoryReason } from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

function emit(host: WarPropertyGrid, type: string, detail: object): void {
  host.dispatchEvent(
    new CustomEvent(type, { detail, bubbles: true, composed: true }),
  );
}

/** One event for one change of the steps. */
export function emitHistory(
  host: WarPropertyGrid,
  reason: WarPropertyHistoryReason,
): void {
  const state = getState(host);
  const past = state.past.length;
  const future = state.future.length;
  state.told.history = `${past},${future}`;
  const detail = {
    canUndo: past > 0,
    canRedo: future > 0,
    past,
    future,
    labels: state.past.map((step) => formatStep(host, step)),
    index: past,
    length: past + future,
    reason,
  };
  host.onHistoryChange?.(detail);
  emit(host, 'war-history-change', detail);
}

/** The redo steps a new edit drops, oldest first. */
export function emitDiscarded(
  host: WarPropertyGrid,
  future: readonly Edit[][],
): void {
  if (!future.length) return;
  const past = getState(host).past.length - 1;
  // The last one undone is the oldest change.
  const entries = [...future]
    .reverse()
    .map((step, i) => createEntry(host, step, 'redo', past + i + 1));
  emit(host, 'war-history-branch-discarded', { entries });
}
