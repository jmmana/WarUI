/** `sorting.categories`: a category that is sorted its own way. */
import { devWarn } from '../../base/dev-warn.js';
import type { PropertyRow, RowOptions } from './property-row.js';
import { getDeclaredIndex, getRowsByMode } from './row-order.js';

/**
 * The top rows of one category, each with what is under it. `top` holds those
 * rows as they were sorted, before a search and before they were opened.
 */
export function getCategoryMembers(
  options: RowOptions,
  name: string,
  members: PropertyRow[][],
  top: ReadonlyMap<string, PropertyRow>,
): PropertyRow[][] {
  const { sorting, localName } = options.host;
  const own = sorting?.categories?.[name];
  if (!own) return members;
  const mode = own.sortMode ?? (own.comparator ? 'custom' : undefined);
  if (!mode) return members;
  if (mode === 'custom' && !own.comparator)
    devWarn(localName, `The category "${name}" needs a comparator.`);
  const branches = new Map(members.map((one) => [one[0]!.id, one]));
  const declared = members
    .map(({ 0: row }) => top.get(row!.id)!)
    .sort((a, b) => getDeclaredIndex(a) - getDeclaredIndex(b));
  return getRowsByMode(options, declared, mode, own.comparator).map((row) =>
    branches.get(row.id)!,
  );
}
