/** The category headings over the top properties. */
import { getDescriptorSet } from './descriptor-map.js';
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
  if (!host.categoryOrder && !getDescriptorSet(host.descriptors).keys)
    return names.sort((a, b) => +(a === fallback) - +(b === fallback));
  const collator = new Intl.Collator(locale);
  return names.sort(
    (a, b) =>
      getPlace(options, a) - getPlace(options, b) || collator.compare(a, b),
  );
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
    groups.some((group) => group[0]!.descriptor.category)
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
    (getDescriptorSet(host.descriptors).keys
      ? 'Misc'
      : text('propertyGridOther'));
  const byName = new Map<string, PropertyRow[][]>();
  for (const group of groups) {
    const name = group[0]!.descriptor.category || fallback;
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
      label: name,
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
