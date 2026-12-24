/** The group of the properties that have no category. */
import type { PropertyRow, RowOptions } from './property-row.js';

/**
 * The name the group goes by. A category the application called the same stays
 * apart: the group then takes a name nobody can type.
 */
export function getUncategorizedName(
  { host, text }: RowOptions,
  rows: readonly PropertyRow[],
): string {
  const label = host.defaultCategory || text('propertyGridOther');
  return rows.some(({ descriptor }) => descriptor.category === label)
    ? `${label}\u0000`
    : label;
}

/** The text of a group name. */
export const getCategoryLabel = (name: string): string =>
  name.replace('\u0000', '');

/** True when its rows go without a heading. */
export const isFlatName = (
  { host }: RowOptions,
  name: string,
  uncategorized: string,
): boolean =>
  name === uncategorized &&
  Boolean(host.sorting?.uncategorized?.startsWith('flat'));

/** `sorting.uncategorized` holds the group at one end; by default the last. */
export function applyPlacement(
  { host }: RowOptions,
  names: string[],
  uncategorized: string,
): string[] {
  if (!names.includes(uncategorized)) return names;
  const others = names.filter((name) => name !== uncategorized);
  const end = host.sorting?.uncategorized ?? 'last';
  return end === 'first' || end === 'flatTop'
    ? [uncategorized, ...others]
    : [...others, uncategorized];
}
