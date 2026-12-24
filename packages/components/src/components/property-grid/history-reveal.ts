/** `revealOnUndo`, `focusOnUndo`: shows the row an undo or redo changed. */
import { getRowId, getState, type Edit } from './grid-state.js';
import { createInverse } from './history-collections.js';
import { getHistoryOptions } from './history-options.js';
import { createRows } from './property-rows.js';
import { openRow } from './selection.js';
import type { GridContext } from './features/grid.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** How long a revealed row is marked unless told otherwise. */
const HIGHLIGHT_MS = 1500;

const marked = new WeakMap<WarPropertyGrid, string>();
const timers = new WeakMap<WarPropertyGrid, ReturnType<typeof setTimeout>>();

/** True while the row of an undo or redo is marked. */
export const isRevealedRow = (host: WarPropertyGrid, id: string): boolean =>
  marked.get(host) === id;

function updateMark(host: WarPropertyGrid, id: string): void {
  clearTimeout(timers.get(host));
  marked.set(host, id);
  const span = getHistoryOptions(host).highlightDuration ?? HIGHLIGHT_MS;
  timers.set(
    host,
    setTimeout(() => {
      marked.delete(host);
      host.requestUpdate();
    }, span),
  );
}

/**
 * Opens the way to the row, scrolls to it and marks it. A row hidden by the
 * search or by a condition is left alone: the announcement tells of it.
 */
export async function handleReveal(
  context: GridContext,
  path: readonly string[],
  mayFocus = true,
): Promise<void> {
  const { host } = context;
  const { revealOnUndo, focusOnUndo = 'none' } = getHistoryOptions(host);
  const focus = mayFocus ? focusOnUndo : 'none';
  if (!revealOnUndo && focus === 'none') return;
  const id = getRowId(path);
  openRow(context, id);
  const state = getState(host);
  if (!createRows({ ...context, state }).some((row) => row.id === id)) return;
  // The row with the tab stop is drawn, also when rows are virtual.
  state.active = id;
  updateMark(host, id);
  host.requestUpdate();
  await host.updateComplete;
  const rows = host.shadowRoot!.querySelectorAll<HTMLElement>('[data-row]');
  const row = [...rows].find((one) => one.dataset.row === id);
  row?.scrollIntoView?.({ block: 'nearest' });
  if (focus === 'none') return;
  const editor = row?.querySelector<HTMLElement>('[part="editor"]');
  ((focus === 'editor' && editor) || row)?.focus();
}

/** The row to show: the list, or the item that is back or moved. */
export function getRevealPath(
  edits: readonly Edit[],
  undo: boolean,
): readonly string[] {
  const { path, list } = edits[0]!;
  if (!list) return path;
  const change = undo ? createInverse(list) : list;
  return change.kind === 'remove' ? path : [...path, String(change.index)];
}
