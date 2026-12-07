import {
  createGrid,
  type GridAggregator,
  type GridGroupPath,
  type GridRowGroup,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { cellOf } from './_demo/cells.js';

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
  controls: [],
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

  render(target) {
    type Line = {
      id: string;
      name: string;
      depth: number;
      values: Record<string, number | undefined>;
    };
    const chosen: Record<string, GridAggregator> = {};
    for (const { id, initial } of numberColumns) chosen[id] = initial;
    let levels = 'both';
    const format = new Intl.NumberFormat('en', { maximumFractionDigits: 3 });
    const compute = () => {
      const api = createGrid({
        rows,
        columns: [
          { id: 'region', field: 'region' },
          { id: 'country', field: 'country' },
          ...numberColumns.map(({ id, label }) => ({
            id,
            field: id,
            label,
            aggregate: chosen[id] as GridAggregator,
          })),
        ],
        getRowId: (order) => order.id,
        grouping: {
          groupBy: levels === 'both' ? ['region', 'country'] : [levels],
        },
      });
      const lines: Line[] = [];
      const walk = (
        groups: readonly GridRowGroup<(typeof rows)[number]>[],
        parent: GridGroupPath,
      ) => {
        for (const group of groups) {
          const path = [...parent, group.key];
          lines.push({
            id: JSON.stringify(path),
            name: String(group.key),
            depth: parent.length,
            values: Object.fromEntries(
              numberColumns.map(({ id }) => [
                id,
                api.getGroupAggregate(path, id) as number | undefined,
              ]),
            ),
          });
          if (group.children) walk(group.children, path);
        }
      };
      walk(api.getGroupedRows(), []);
      api.dispose();
      return lines;
    };
    const view = createGrid<Line>({
      batching: 'sync',
      rows: compute(),
      getRowId: (row) => row.id,
      columns: [
        { id: 'group', field: 'name', header: 'Group', width: 200 },
        ...numberColumns.map(({ id, label }) => ({
          id,
          header: label,
          valueGetter: (line: Line) => line.values[id],
        })),
      ],
    });
    const demo = mountGridDemo<Line>(target, {
      grid: view,
      label: 'Order aggregates',
      height: 320,
      selection: 'none',
      editable: [],
      renderCell: (host, line, columnId) => {
        const { el } = cellOf(host);
        const column = numberColumns.find((item) => item.id === columnId);
        if (!column) {
          el.setAttribute('role', 'rowheader');
          el.removeAttribute('aria-label');
          host.style.paddingInlineStart = `${line.depth * 16}px`;
          host.textContent = line.name;
          return;
        }
        const result = line.values[column.id];
        host.textContent = result === undefined ? '—' : format.format(result);
        el.setAttribute(
          'aria-label',
          `${column.label}, ${chosen[column.id] as string}, ${result === undefined ? 'empty' : host.textContent}`,
        );
      },
      decorateHeader: (cell, columnId) => {
        const aggregate = chosen[columnId] as string | undefined;
        if (aggregate)
          cell.setAttribute('aria-description', `Aggregate: ${aggregate}`);
      },
    });
    const update = () => {
      view.setRows(compute());
      demo.refresh();
    };
    demo.select(
      'Group by',
      [
        ['both', 'Region then Country'],
        ['region', 'Region'],
        ['country', 'Country'],
      ],
      (value) => {
        levels = value;
        update();
      },
      'both',
    );
    for (const { id, label, initial } of numberColumns)
      demo.select(
        `${label} aggregator`,
        operations.map((value) => [value, value] as const),
        (value) => {
          chosen[id] = value as (typeof operations)[number];
          update();
        },
        initial,
      );
  },
} satisfies Example;
