/** The category headings over the top properties. */
import { getHostDescriptors } from './host-descriptors.js';
import { getTranslation } from './localize.js';
import { formatName } from './property-infer.js';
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
    const at = order.indexOf(name);
    return at < 0 ? Number.MAX_VALUE : at;
  }
  const map = order as Readonly<Record<string, number>>;
  return Object.hasOwn(map, name) ? map[name]! : Number.MAX_VALUE;
}

/**
 * With `categoryOrder` or a list of descriptors: the named ones first, the
 * rest by alphabet. Otherwise as they appear, the uncategorised last.
 */
function getSortedNames(
  options: RowOptions,
  names: string[],
  fallback: string,
): string[] {
  const { host, locale } = options;
  if (!host.categoryOrder && !getHostDescriptors(host).keys)
    return names.sort((a, b) => +(a === fallback) - +(b === fallback));
  const collator = new Intl.Collator(locale);
  return names.sort(
    (a, b) =>
      getPlace(options, a) - getPlace(options, b) || collator.compare(a, b),
  );
}

/** The heading of a category: translated when it has a key. */
function getHeading(
  { host }: RowOptions,
  name: string,
  { path, descriptor }: PropertyRow,
): string {
  const { categoryKey, category } = descriptor;
  if (!categoryKey) return name;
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

/** Puts the top rows under their category headings. */
export function getGroupedRows(
  options: RowOptions,
  groups: readonly PropertyRow[][],
  term: string,
): GridRow[] {
  const { host, state, text } = options;
  const fallback =
    host.defaultCategory ||
    (getHostDescriptors(host).keys ? 'Misc' : text('propertyGridOther'));
  const byName = new Map<string, PropertyRow[][]>();
  for (const group of groups) {
    const { category, categoryKey } = group[0]!.descriptor;
    const name = category || categoryKey || fallback;
    byName.set(name, [...(byName.get(name) ?? []), group]);
  }
  const names = getSortedNames(options, [...byName.keys()], fallback);
  return names.flatMap((name): GridRow[] => {
    const id = `category:${name}`;
    const expanded = Boolean(term) || options.all || !state.closed.has(id);
    const members = byName.get(name)!;
    const heading: CategoryRow = {
      kind: 'category',
      id,
      name,
      label: getHeading(options, name, members[0]![0]!),
      level: 1,
      expanded,
      count: members.length,
    };
    const rows = members
      .flat()
      .map((row) => ({ ...row, level: row.level + 1 }));
    return expanded ? [heading, ...rows] : [heading];
  });
}
