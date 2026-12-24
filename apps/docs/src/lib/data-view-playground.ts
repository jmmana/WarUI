import type { WarDataView } from '@warlockcode/warui';

export type PlaygroundValues = Readonly<
  Record<string, string | number | boolean>
>;

/** Label of each knob in the announcements. */
const LABELS: Readonly<Record<string, string>> = {
  density: 'density',
  selection: 'selection mode',
  count: 'row count',
  headers: 'column headers',
};

/** The same rows on every visit. */
export function getSeededRows(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    name: `Product ${index + 1}`,
    category: ['Tools', 'Paper', 'Cables'][index % 3]!,
    price: ((index * 37) % 90) + 10,
    stock: (index * 13) % 50,
  }));
}

export const PLAYGROUND_COLUMNS = [
  { field: 'id', header: 'Id' },
  { field: 'name', header: 'Name' },
  { field: 'category', header: 'Category' },
  { field: 'price', header: 'Price' },
  { field: 'stock', header: 'Stock' },
];

/** What changed between two sets of knob values, such as "density set to compact". */
export function getChangeText(
  before: PlaygroundValues,
  after: PlaygroundValues,
): string {
  return Object.keys(LABELS)
    .filter((name) => before[name] !== after[name])
    .map((name) => {
      const value = after[name];
      const text = typeof value === 'boolean' ? (value ? 'on' : 'off') : value;
      return `${LABELS[name]} set to ${String(text)}`;
    })
    .join(', ');
}

/** Puts the knob values on the list; the rows are only replaced when their number changes. */
export function applyPlaygroundValues(
  element: WarDataView,
  values: PlaygroundValues,
): void {
  const count = Number(values.count);
  element.showRowHeader = Boolean(values.headers);
  element.selectionMode = values.selection as WarDataView['selectionMode'];
  element.setDensity(values.density as Parameters<WarDataView['setDensity']>[0]);
  if (element.data?.length !== count) {
    element.data = getSeededRows(count);
    element.scrollTop = 0;
  }
}
