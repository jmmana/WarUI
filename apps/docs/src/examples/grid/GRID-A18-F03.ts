import {
  createGrid,
  createPivotColumns,
  type PivotColumns,
} from '@warlockcode/warui-core';
import type { ColumnDef } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const pivot = createPivotColumns(grid, {
  columns: [
    { id: 'year', enablePivot: true },
    { id: 'revenue', enableValue: true },
  ],
  pivot: { columns: ['year'], valueFields: [{ columnId: 'revenue', label: 'Revenue' }] },
  onPivotResultColumnsChange: (e) => console.log(e.added, e.removed),
});
pivot.getPivotResultColumns();`;

interface Sale {
  id: number;
  region: string;
  year: number;
  quarter: string;
  channel: string;
  revenue: number;
}

const regions = ['Europe', 'Asia', 'Americas', 'Africa'];
const channels = ['Online', 'Retail', 'Partner'];
const makeRows = (): Sale[] =>
  Array.from({ length: 200 }, (_, i) => ({
    id: i + 1,
    region: regions[i % regions.length] as string,
    year: 2021 + (i % 4),
    quarter: `Q${1 + (Math.floor(i / 4) % 4)}`,
    channel: channels[i % channels.length] as string,
    revenue: 100 + ((i * 37) % 900),
  }));

const columns: ColumnDef<Sale>[] = [
  { id: 'id', field: 'id', header: 'Id', width: 72 },
  { id: 'region', field: 'region', header: 'Region', width: 140 },
  { id: 'year', field: 'year', header: 'Year', width: 100 },
  { id: 'quarter', field: 'quarter', header: 'Quarter', width: 100 },
  { id: 'channel', field: 'channel', header: 'Channel', width: 120 },
  { id: 'revenue', field: 'revenue', header: 'Revenue', width: 120 },
];

export default {
  featureId: 'GRID-A18-F03',
  title: 'Column zone: dynamic pivot columns',
  description:
    'Result columns are generated from the distinct values of the column zone fields, with nested header groups.',
  expectedBehavior:
    'Year in the column zone gives four revenue columns. A second field nests headers. Injecting a row with Year 2025 adds a column without a reload.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'getPivotResultColumns',
      description: 'Lists result columns with stable ids.',
    },
    {
      kind: 'Method',
      name: 'setPivotColumns',
      description: 'Changes the column zone fields.',
    },
    {
      kind: 'Property',
      name: 'pivot.columnKeyComparator',
      description: 'Orders keys left to right.',
    },
    {
      kind: 'Property',
      name: 'pivot.columnHeaderLabel',
      description: 'Formats leaf header text.',
    },
    {
      kind: 'Event',
      name: 'onPivotResultColumnsChange',
      description: 'Fires when the set of result columns changes.',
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
    const source = createGrid<Sale>({
      batching: 'sync',
      rows: makeRows(),
      columns,
      getRowId: (r) => String(r.id),
    });
    const pivot: PivotColumns<Sale> = createPivotColumns(source, {
      columns: [
        { id: 'year', enablePivot: true },
        { id: 'quarter', enablePivot: true },
        { id: 'channel', enablePivot: true },
        { id: 'revenue', enableValue: true },
      ],
      pivot: {
        columns: ['year'],
        valueFields: [{ columnId: 'revenue', label: 'Revenue' }],
      },
    });
    type Line = { id: string; members: Sale[] };
    // One row per region and one column per pivot result column.
    const result = () => {
      const rows = source.getState().rows;
      return createGrid<Line>({
        batching: 'sync',
        getRowId: (r) => r.id,
        rows: [...new Set(rows.map((r) => r.region))].sort().map((region) => ({
          id: region,
          members: rows.filter((r) => r.region === region),
        })),
        columns: [
          { id: 'region', field: 'id', header: 'Region', width: 140 },
          ...pivot.getPivotResultColumns().map((column) => ({
            id: column.id,
            header: column.header,
            width: 220,
            valueGetter: (line: Line) =>
              pivot.getColumnValue(line.members, column.id) ?? '—',
          })),
        ],
      });
    };
    const demo = mountGridDemo<Line>(target, {
      grid: result(),
      label: 'Pivot result',
      height: 240,
      selection: 'none',
      editable: [],
    });

    let first = 'year';
    let nested = false;
    let order = 'asc';
    let injected = false;

    const status = demo.output('Result columns', '', 'Result size');
    const log = demo.log('Result column changes', 'Column changes');
    const draw = () => {
      status.value = `${pivot.getPivotResultColumns().length} result columns`;
      demo.setGrid(result());
    };

    pivot.onPivotResultColumnsChange((e) => {
      log.add(`${e.added.length} added, ${e.removed.length} removed`);
    });
    source.subscribe(
      (s) => s.rows,
      () => draw(),
    );

    const apply = () => {
      const second = first === 'quarter' ? 'year' : 'quarter';
      pivot.setPivotColumns(nested ? [first, second] : [first]);
      const cmp = {
        asc: undefined,
        desc: (a: string, b: string) =>
          Number(b) - Number(a) || (a < b ? 1 : a > b ? -1 : 0),
        custom: (a: string, b: string) =>
          a.length - b.length || (a < b ? -1 : a > b ? 1 : 0),
      }[order];
      pivot.setColumnKeyComparator(cmp);
      draw();
    };

    demo.select(
      'Column field',
      [
        ['year', 'Year'],
        ['quarter', 'Quarter'],
        ['channel', 'Channel'],
      ],
      (v) => {
        first = v;
        apply();
      },
      'year',
    );
    demo.toggle('Add a second column field', false, (on) => {
      nested = on;
      apply();
    });
    demo.select(
      'Column key sort',
      [
        ['asc', 'Ascending'],
        ['desc', 'Descending'],
        ['custom', 'Custom (length, then alphabetical)'],
      ],
      (v) => {
        order = v;
        apply();
      },
      'asc',
    );
    demo.button('Inject a row with year 2025', () => {
      if (injected) return;
      injected = true;
      source.setRows([
        ...source.getState().rows,
        {
          id: 9001,
          region: 'Europe',
          year: 2025,
          quarter: 'Q1',
          channel: 'Online',
          revenue: 500,
        },
      ]);
    });
    draw();
  },
} satisfies Example;
