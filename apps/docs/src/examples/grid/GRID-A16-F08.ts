import {
  createGrid,
  type GridAggregator,
  type GridGroupPath,
  type GridRowGroup,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const rows = [
  {
    id: 'a',
    region: 'North',
    country: 'Canada',
    revenue: 100,
    discount: 3,
    qty: 2,
  },
  {
    id: 'b',
    region: 'North',
    country: 'Canada',
    revenue: 140,
    discount: 6,
    qty: 6,
  },
  {
    id: 'c',
    region: 'North',
    country: 'USA',
    revenue: 220,
    discount: 15,
    qty: 3,
  },
  {
    id: 'd',
    region: 'South',
    country: 'Colombia',
    revenue: 80,
    discount: null,
    qty: 1,
  },
];
const numberColumns = [
  { id: 'revenue', label: 'Revenue', initial: 'sum' },
  { id: 'discount', label: 'Discount', initial: 'avg' },
  { id: 'qty', label: 'Quantity', initial: 'max' },
] as const;
const operations = ['sum', 'avg', 'min', 'max', 'count'] as const;
const controls = numberColumns.map(({ id, label, initial }) => ({
  name: id,
  label: `${label} aggregator`,
  type: 'select' as const,
  default: initial,
  options: operations.map((value) => ({ value, label: value })),
}));
const source = `const grid = createGrid({ rows, columns: [
  { id: 'region', field: 'region' },
  { id: 'country', field: 'country' },
  { id: 'revenue', field: 'revenue', aggregate: 'sum' },
], grouping: { groupBy: ['region', 'country'] } });
console.log(grid.getGroupAggregate(['North'], 'revenue'));`;

export default {
  featureId: 'GRID-A16-F08',
  title: 'Calculate group aggregates',
  description:
    'Apply numeric aggregators to orders grouped by region and country.',
  expectedBehavior:
    'Changing an aggregator updates its column. Average divides the parent sum by its numeric leaf count.',
  controls: [
    {
      name: 'levels',
      label: 'Group by',
      type: 'select',
      default: 'both',
      options: [
        { value: 'both', label: 'Region then Country' },
        { value: 'region', label: 'Region' },
        { value: 'country', label: 'Country' },
      ],
    },
    ...controls,
  ],
  api: [
    {
      kind: 'Property',
      name: 'columns[].aggregate',
      type: '"sum" | "avg" | "min" | "max" | "count"',
      description:
        'Built-in numeric aggregate. Count includes null-valued rows.',
    },
    {
      kind: 'Method',
      name: 'getGroupAggregate(path, columnId)',
      description: 'Reads an aggregate from the group leaves.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Order aggregates');
    const headers = table.createTHead().insertRow();
    const heading = doc.createElement('th');
    heading.textContent = 'Group';
    headers.append(heading);
    const numbers = numberColumns.map(({ id, label, initial }) => {
      const aggregate: GridAggregator =
        operations.find((op) => op === values[id]) ?? initial;
      const th = doc.createElement('th');
      th.textContent = label;
      th.setAttribute('aria-description', `Aggregate: ${aggregate}`);
      headers.append(th);
      return { id, field: id, label, aggregate };
    });
    const api = createGrid({
      rows,
      columns: [
        { id: 'region', field: 'region' },
        { id: 'country', field: 'country' },
        ...numbers,
      ],
      getRowId: (order) => order.id,
      grouping: {
        groupBy:
          values.levels === 'both'
            ? ['region', 'country']
            : [String(values.levels)],
      },
    });
    const body = table.createTBody();
    const format = new Intl.NumberFormat('en', { maximumFractionDigits: 3 });
    function render(
      groups: readonly GridRowGroup<(typeof rows)[number]>[],
      parent: GridGroupPath,
    ) {
      for (const group of groups) {
        const path = [...parent, group.key];
        const row = body.insertRow();
        const name = doc.createElement('th');
        name.scope = 'row';
        name.textContent = String(group.key);
        name.style.paddingInlineStart = `${parent.length * 16}px`;
        row.append(name);
        for (const column of numbers) {
          const result = api.getGroupAggregate(path, column.id);
          const cell = row.insertCell();
          cell.textContent = result === undefined ? '—' : format.format(result);
          cell.setAttribute(
            'aria-label',
            `${column.label}, ${column.aggregate}, ${result === undefined ? 'empty' : cell.textContent}`,
          );
        }
        if (group.children) render(group.children, path);
      }
    }
    render(api.getGroupedRows(), []);
    api.dispose();
    target.append(table);
  },
} satisfies Example;
