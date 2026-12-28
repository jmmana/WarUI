/** `getChangeSummary`: every pending change, in the order of the rows. */
import { formatChange, hasSecretInside } from './change-text.js';
import { getGivenValues } from './kept.js';
import { getRowId, getState } from './grid-state.js';
import { getCountedDifferences } from './object-differences.js';
import { formatName } from './property-infer.js';
import type { WarPropertyGrid } from './war-property-grid.js';
import {
  createNodeCopy,
  createSnapshot,
  getPath,
  isCopyable,
  isEqual,
} from './object-path.js';
import { isSecret } from './history-value.js';
import { getAllRows, type GridContext } from './features/grid.js';
import type { GridRow, PropertyRow } from './property-rows.js';
import type { WarPropertySummaryEntry } from './reset-types.js';

/** One pending change, before its values are copied. */
export interface Pending {
  readonly keys: readonly string[];
  readonly label: string;
  /** Absent for a key that was taken away and has no row. */
  readonly row?: PropertyRow;
}

/** The changed rows; a changed list stands for its items. */
function getChanged(
  context: GridContext,
  rows: readonly GridRow[],
): PropertyRow[] {
  const isToDefault = context.host.diffAgainst === 'default';
  const lists: string[] = [];
  return rows.filter((row): row is PropertyRow => {
    if (row.kind !== 'property' || row.type === 'object') return false;
    const isAway = isToDefault ? row.nonDefault : row.dirty;
    if (!isAway || lists.some((id) => row.id.startsWith(id))) return false;
    if (row.type === 'array') lists.push(`${row.id.slice(0, -1)},`);
    return true;
  });
}

/** Keys taken away that no row shows any more. */
function getRemoved(context: GridContext, rows: readonly GridRow[]): Pending[] {
  const { host } = context;
  if (host.diffAgainst === 'default') return [];
  const { targets } = getState(host);
  const shown = new Set(rows.map((row) => row.id));
  return getCountedDifferences(host).flatMap(({ op, path, object }) => {
    const keys = path.map(String);
    const parent = getPath(targets[object], keys.slice(0, -1));
    if (op !== 'remove' || Array.isArray(parent)) return [];
    if (shown.has(getRowId(keys))) return [];
    return [{ keys, label: formatName(keys.at(-1)!) }];
  });
}

/** Every pending change in row order; `rows` saves working them out. */
export function getPending(
  context: GridContext,
  rows: readonly GridRow[] = getAllRows(context),
): Pending[] {
  const changed = getChanged(context, rows).map((row) => ({
    keys: row.path,
    label: row.label,
    row,
  }));
  return [...changed, ...getRemoved(context, rows)];
}

/** True when the values may only leave as text. */
const isHidden = (
  context: GridContext,
  keys: readonly string[],
  values: readonly unknown[],
): boolean =>
  isSecret(context.host, keys) ||
  values.some((one) => hasSecretInside(context, keys, one));

/** The current value as text. */
function formatCurrent(context: GridContext, { keys, row }: Pending): string {
  if (row?.mixed) return context.text('propertyGridMixed');
  return formatChange(context, keys, row?.value);
}

/** One entry; a password is masked in the text and in the values. */
export function createEntry(
  context: GridContext,
  pending: Pending,
): WarPropertySummaryEntry {
  const { keys, label, row } = pending;
  const isToDefault = context.host.diffAgainst === 'default';
  const given = getGivenValues(context, keys, !isToDefault);
  const [before] = given;
  // Several objects may have started from different values.
  const previousText = given.every((one) => isEqual(one, before))
    ? formatChange(context, keys, before)
    : context.text('propertyGridMixed');
  const text = formatCurrent(context, pending);
  // A list or object with a password inside stays as text too.
  const isMasked = isHidden(context, keys, [...given, row?.value]);
  return {
    path: keys.join('.'),
    keys,
    label,
    previous: isMasked ? previousText : before,
    value: isMasked
      ? text
      : createSnapshot(row?.value, isCopyable, createNodeCopy),
    previousText,
    text,
  };
}

/** What differs from the original, or from the default (`diffAgainst`). */
export const getSummaryEntries = (
  context: GridContext,
): readonly WarPropertySummaryEntry[] =>
  getPending(context).map((pending) => createEntry(context, pending));

/** `getChangeSummary()`; nothing before the grid has been drawn. */
export function getChangeSummary(
  host: WarPropertyGrid,
): readonly WarPropertySummaryEntry[] | undefined {
  const { context } = getState(host);
  return context && getSummaryEntries(context);
}
