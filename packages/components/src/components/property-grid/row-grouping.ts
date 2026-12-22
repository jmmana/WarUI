/** The category headings over the top properties. */
import type {
  CategoryRow,
  GridRow,
  PropertyRow,
  RowOptions,
} from './property-rows.js';

/** Puts the top rows under their category headings. */
export function getGroupedRows(
  options: RowOptions,
  groups: readonly PropertyRow[][],
  term: string,
): GridRow[] {
  const byName = new Map<string, PropertyRow[][]>();
  const other = options.text('propertyGridOther');
  for (const group of groups) {
    const name = group[0]!.descriptor.category ?? '';
    byName.set(name, [...(byName.get(name) ?? []), group]);
  }
  const names = [...byName.keys()].sort((a, b) => +!a - +!b);
  return names.flatMap((name): GridRow[] => {
    const id = `category:${name}`;
    const expanded =
      Boolean(term) || options.all || !options.state.closed.has(id);
    const members = byName.get(name)!;
    const heading: CategoryRow = {
      kind: 'category',
      id,
      label: name || other,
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
