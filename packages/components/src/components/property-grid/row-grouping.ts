/** The category headings over the top properties. */
import { devWarn } from '../../base/dev-warn.js';
import { getCategoryMembers } from './category-override.js';
import { getHostDescriptors } from './host-descriptors.js';
import { getTranslation } from './localize.js';
import { getPinnedFirst, getPinnedGroups } from './pinning.js';
import { formatName } from './property-infer.js';
import {
  applyPlacement,
  getCategoryLabel,
  getUncategorizedName,
  isFlatName,
} from './uncategorized.js';
import { getCollator, getDeclaredIndex, getSign } from './row-order.js';
import { getSortedSafely } from './sort-errors.js';
import type { WarPropertySortCategory } from './sort-types.js';
import type {
  CategoryRow,
  GridRow,
  PropertyRow,
  RowOptions,
} from './property-row.js';

/** Where a category goes: its place in `categoryOrder`, or last. */
function getPlace({ host }: RowOptions, name: string): number {
  const order = host.categoryOrder;
  if (!order) return Number.MAX_VALUE;
  if (Array.isArray(order)) {
    const at = order.lastIndexOf(name);
    if (order.indexOf(name) !== at)
      devWarn(host.localName, `categoryOrder names "${name}" twice.`);
    return at < 0 ? Number.MAX_VALUE : at;
  }
  const map = order as Readonly<Record<string, number>>;
  return Object.hasOwn(map, name) ? map[name]! : Number.MAX_VALUE;
}

/** A heading as `sorting.categoryComparator` sees it. */
function getInfo(
  options: RowOptions,
  name: string,
  groups: readonly PropertyRow[][],
): WarPropertySortCategory {
  const place = getPlace(options, name);
  return {
    name,
    properties: groups.map(({ 0: row }) => row!.path.at(-1)!),
    order: place === Number.MAX_VALUE ? undefined : place,
  };
}

/**
 * With `categoryOrder` or a list of descriptors: the named ones first, the
 * rest by alphabet. Otherwise as they appear, the uncategorised last.
 * `sorting` may ask for another order.
 */
function getSortedNames(
  options: RowOptions,
  byName: ReadonlyMap<string, PropertyRow[][]>,
  fallback: string,
): string[] {
  const { host } = options;
  const { categoryMode, categoryComparator } = host.sorting ?? {};
  const names = [...byName.keys()];
  const first = (name: string) =>
    Math.min(...byName.get(name)!.map(({ 0: row }) => getDeclaredIndex(row!)));
  if (categoryMode || categoryComparator)
    names.sort((a, b) => first(a) - first(b));
  if (categoryComparator) {
    const info = (name: string) => getInfo(options, name, byName.get(name)!);
    return getSortedSafely(
      host,
      categoryComparator,
      names,
      (a, b) => categoryComparator(info(a), info(b)) || 0,
    );
  }
  const byPlace = (a: string, b: string) =>
    getPlace(options, a) - getPlace(options, b);
  if (categoryMode === 'firstAppearance') return names.sort(byPlace);
  if (!categoryMode && !host.categoryOrder && !getHostDescriptors(host).keys)
    return names.sort((a, b) => +(a === fallback) - +(b === fallback));
  const collator = getCollator(options);
  const sign = categoryMode ? getSign(host) : 1;
  return names.sort((a, b) => byPlace(a, b) || collator.compare(a, b) * sign);
}

/** The heading of a category: translated when it has a key. */
function getHeading(
  { host }: RowOptions,
  name: string,
  { path, descriptor }: PropertyRow,
): string {
  const { categoryKey, category } = descriptor;
  if (host.showMessageKeys && categoryKey) return categoryKey;
  if (!categoryKey) return descriptor.categoryText ?? getCategoryLabel(name);
  const found = getTranslation(host, categoryKey, path, descriptor);
  return found ?? category ?? formatName(categoryKey);
}

/** True when the top rows go under headings. */
export function isGrouped(
  { host }: RowOptions,
  groups: readonly PropertyRow[][],
): boolean {
  if (host.view === 'alphabetical' || host.groupByCategory === false)
    return false;
  return (
    Boolean(host.groupByCategory || host.defaultCategory) ||
    groups.some(
      ({ 0: row }) => row!.descriptor.category || row!.descriptor.categoryKey,
    )
  );
}

/** The top rows, and their descendants, by the name of their category. */
function getCategoryGroups(
  groups: readonly PropertyRow[][],
  fallback: string,
): Map<string, PropertyRow[][]> {
  const byName = new Map<string, PropertyRow[][]>();
  for (const group of groups) {
    const { category, categoryKey } = group[0]!.descriptor;
    const name = category?.trim() ? category : categoryKey || fallback;
    byName.set(name, [...(byName.get(name) ?? []), group]);
  }
  return byName;
}

/** The rows of one heading, indented under it. */
function createSection(
  options: RowOptions,
  name: string,
  label: string,
  members: readonly PropertyRow[][],
  term: string,
): GridRow[] {
  const id = `category:${name}`;
  const expanded =
    Boolean(term) || options.all || !options.state.closed.has(id);
  const heading: CategoryRow = {
    kind: 'category',
    id,
    name,
    label,
    level: 1,
    expanded,
    count: members.length,
  };
  const rows = members.flat().map((row) => ({ ...row, level: row.level + 1 }));
  return expanded ? [heading, ...rows] : [heading];
}

/** The `Pinned` section above the headings; empty when nothing is pinned. */
function createPinnedSection(
  options: RowOptions,
  members: readonly PropertyRow[][],
  taken: ReadonlyMap<string, unknown>,
  term: string,
): GridRow[] {
  if (!members.length) return [];
  const label = options.text('propertyGridPinned');
  // A category of the same name stays apart.
  const name = taken.has(label) ? `${label}\u0000pin` : label;
  return createSection(options, name, label, members, term);
}

/**
 * Puts the top rows under their category headings. The headings are ordered
 * from all of `top`, so that a search does not move them.
 */
export function getGroupedRows(
  options: RowOptions,
  groups: readonly PropertyRow[][],
  term: string,
  top: readonly PropertyRow[],
  pins: ReadonlySet<string>,
): GridRow[] {
  const { host } = options;
  const fallback = getUncategorizedName(options, top);
  const all = getCategoryGroups(
    top.map((row) => [row]),
    fallback,
  );
  const sorted = getSortedNames(options, all, fallback);
  if (new Set(sorted.map((one) => one.toLowerCase())).size < sorted.length)
    devWarn(host.localName, 'Two categories differ only in case.');
  const inSection = host.sorting?.pinScope !== 'category';
  const split = getPinnedGroups(inSection ? pins : new Set(), groups);
  const byName = getCategoryGroups(split.rest, fallback);
  const names = applyPlacement(options, sorted, fallback).filter((name) =>
    byName.has(name),
  );
  const heads = new Map(top.map((row) => [row.id, row]));
  const listed = names.flatMap((name): GridRow[] => {
    if (isFlatName(options, name, fallback))
      return getPinnedFirst(pins, byName.get(name)!).flat();
    const members = getPinnedFirst(
      inSection ? new Set() : pins,
      getCategoryMembers(options, name, byName.get(name)!, heads),
    );
    const label = getHeading(options, name, members[0]![0]!);
    return createSection(options, name, label, members, term);
  });
  return [...createPinnedSection(options, split.pinned, all, term), ...listed];
}
