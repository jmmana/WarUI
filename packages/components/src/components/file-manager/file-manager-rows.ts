/** The rows of the list and of the grid: all of them, or only those in view. */
import { repeat } from 'lit/directives/repeat.js';
import type * as Virtual from './features/virtual.js';
import type { FileManagerState } from './file-manager-state.js';

/** Folders longer than this draw only the rows in view. */
export const LONG_FOLDER = 200;

export interface RowSource {
  count: number;
  /** Items in one row: 1 in the list. */
  columns: number;
  /** The row that holds the tab stop. */
  focused: number;
  key: (row: number) => string;
  draw: (row: number) => unknown;
}

/** Until the virtual renderer arrives, a long folder shows its first rows. */
export function renderItemRows(host: FileManagerState, source: RowSource) {
  const { count, columns, focused, key, draw } = source;
  const isLong = count * columns > LONG_FOLDER;
  const virtual = isLong ? host.loaded<typeof Virtual>('virtual') : undefined;
  if (virtual) return virtual.renderRows(host, count, focused, key, draw);
  const first = Math.min(count, Math.ceil(LONG_FOLDER / columns));
  return repeat(
    Array.from({ length: first }, (_, row) => row),
    key,
    (row) => draw(row),
  );
}
