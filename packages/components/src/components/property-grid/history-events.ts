/** What the host is told about the steps: `war-history-change` and the rest. */
import { getState, type Edit } from './grid-state.js';
import { formatStep, getStepTime } from './history-labels.js';
import { createPublicPath } from './object-path.js';
import type {
  WarPropertyHistoryEntry,
  WarPropertyHistoryReason,
} from './property-grid-types.js';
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
    labels: state.past.map(formatStep),
    index: past,
    length: past + future,
    reason,
  };
  host.onHistoryChange?.(detail);
  emit(host, 'war-history-change', detail);
}

/** A step as plain data of its own. */
function createEntry(
  host: WarPropertyGrid,
  step: readonly Edit[],
): WarPropertyHistoryEntry {
  const [target] = getState(host).targets;
  const paths = new Map(step.map((edit) => [edit.path.join('.'), edit.path]));
  return {
    label: formatStep(step),
    paths: [...paths.values()].map((path) => createPublicPath(target, path)),
    timestamp: getStepTime(step),
  };
}

/** The redo steps a new edit drops, oldest first. */
export function emitDiscarded(
  host: WarPropertyGrid,
  future: readonly Edit[][],
): void {
  if (!future.length) return;
  // The last one undone is the oldest change.
  const entries = [...future].reverse().map((step) => createEntry(host, step));
  emit(host, 'war-history-branch-discarded', { entries });
}
