/** `historyIgnore`, `ignoreCategories`, `filter`: what makes no step. */
import { devWarn } from '../../base/dev-warn.js';
import { getState, type Edit } from './grid-state.js';
import { getPathDescriptor } from './host-descriptors.js';
import { createEntry } from './history-entries.js';
import { getHistoryOptions, hasHistory } from './history-options.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** The nearest of the property and its parents that says so decides. */
function isIgnored(host: WarPropertyGrid, path: readonly string[]): boolean {
  const skipped = getHistoryOptions(host).ignoreCategories ?? [];
  for (let end = path.length; end > 0; end--) {
    const own = getPathDescriptor(host, path.slice(0, end));
    if (own.historyIgnore !== undefined) return own.historyIgnore;
    if (own.category !== undefined && skipped.includes(own.category))
      return true;
  }
  return false;
}

/** The edits that go into a step; none when the filter rejects it. */
export function getTrackedEdits(host: WarPropertyGrid, edits: Edit[]): Edit[] {
  if (!hasHistory(host)) return edits;
  const kept = edits.filter(
    (edit) => !edit.unrecorded && !isIgnored(host, edit.path),
  );
  const { filter } = getHistoryOptions(host);
  if (!filter || !kept.length) return kept;
  const index = getState(host).past.length + 1;
  try {
    return filter(createEntry(host, kept, 'undo', index)) === false ? [] : kept;
  } catch (error) {
    devWarn(host.localName, `history.filter threw: ${String(error)}`);
    return kept;
  }
}
