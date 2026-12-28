/** `getChangeSummary`: every pending change, in the order of the rows. */
import { formatChange, hasSecretInside } from './change-text.js';
import { getGivenValues } from './kept.js';
import { getState } from './grid-state.js';
import type { WarPropertyGrid } from './war-property-grid.js';
import { createNodeCopy, createSnapshot, isCopyable } from './object-path.js';
import { isSecret } from './history-value.js';
import { getAllRows, type GridContext } from './features/grid.js';
import type { PropertyRow } from './property-rows.js';
import type { WarPropertySummaryEntry } from './reset-types.js';

/** The changed rows; a changed list stands for its items. */
function getChanged(context: GridContext): PropertyRow[] {
  const isToDefault = context.host.diffAgainst === 'default';
  const lists: string[] = [];
  return getAllRows(context).filter((row): row is PropertyRow => {
    if (row.kind !== 'property' || row.type === 'object') return false;
    const isAway = isToDefault ? row.nonDefault : row.dirty;
    if (!isAway || lists.some((id) => row.id.startsWith(id))) return false;
    if (row.type === 'array') lists.push(`${row.id.slice(0, -1)},`);
    return true;
  });
}

/** One entry; a password is masked in the text and in the values. */
function createEntry(
  context: GridContext,
  row: PropertyRow,
): WarPropertySummaryEntry {
  const isToDefault = context.host.diffAgainst === 'default';
  const [before] = getGivenValues(context, row.path, !isToDefault);
  // A list or object with a password inside stays as text too.
  const isHidden =
    isSecret(context.host, row.path) ||
    [before, row.value].some((one) => hasSecretInside(context, row.path, one));
  const previousText = formatChange(context, row.path, before);
  const text = row.mixed
    ? context.text('propertyGridMixed')
    : formatChange(context, row.path, row.value);
  return {
    path: row.path.join('.'),
    keys: row.path,
    label: row.label,
    previous: isHidden ? previousText : before,
    value: isHidden
      ? text
      : createSnapshot(row.value, isCopyable, createNodeCopy),
    previousText,
    text,
  };
}

/** What differs from the original, or from the default (`diffAgainst`). */
export const getSummaryEntries = (
  context: GridContext,
): readonly WarPropertySummaryEntry[] =>
  getChanged(context).map((row) => createEntry(context, row));

/** `getChangeSummary()`; nothing before the grid has been drawn. */
export function getChangeSummary(
  host: WarPropertyGrid,
): readonly WarPropertySummaryEntry[] | undefined {
  const { context } = getState(host);
  return context && getSummaryEntries(context);
}
