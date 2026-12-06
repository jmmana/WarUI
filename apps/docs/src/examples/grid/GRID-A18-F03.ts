import { createPivotColumns, type PivotColumns } from '@warlockcode/warui-core';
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
    const demo = mountGridDemo<Sale>(target, {
      label: 'Sales',
      data: makeRows(),
      columns,
      gridOptions: {
        getRowId: (r) => String(r.id),
        defaultColDef: { sortable: true },
      },
    });
    const grid = demo.grid;
    const doc = target.ownerDocument;
    const pivot: PivotColumns<Sale> = createPivotColumns(grid, {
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

    let first = 'year';
    let nested = false;
    let order = 'asc';
    let injected = false;

    const status = demo.output('Result columns', '', 'Pivot result');
    const log = demo.log('Result column changes', 'Column changes');
    const holder = demo.box('Pivot result');
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Pivot result');
    const scroller = doc.createElement('div');
    scroller.style.cssText = 'overflow:auto;max-width:100%';
    scroller.append(table);
    holder.append(scroller);

    const th = (text: string, scope: string) => {
      const c = doc.createElement('th');
      c.scope = scope;
      c.textContent = text;
      return c;
    };
    const draw = () => {
      const cols = pivot.getPivotResultColumns();
      const h = pivot.getPivotHeaderGroups();
      status.value = `${cols.length} result columns`;
      const head = doc.createElement('thead');
      h.groups.forEach((cells, level) => {
        const tr = doc.createElement('tr');
        if (level === 0) {
          const corner = th('Region', 'col');
          corner.rowSpan = h.groups.length + 1;
          tr.append(corner);
        }
        for (const cell of cells) {
          const c = th(cell.label, 'colgroup');
          c.colSpan = cell.colSpan;
          c.setAttribute('aria-colspan', String(cell.colSpan));
          c.setAttribute('aria-colindex', String(cell.colIndex + 1));
          tr.append(c);
        }
        head.append(tr);
      });
      const leaf = doc.createElement('tr');
      for (const [i, cell] of h.leaf.entries()) {
        const c = th(cell.label, 'col');
        c.setAttribute('aria-colindex', String(i + 2));
        leaf.append(c);
      }
      head.append(leaf);
      const body = doc.createElement('tbody');
      const rows = grid.getState().rows;
      for (const region of [...new Set(rows.map((r) => r.region))].sort()) {
        const members = rows.filter((r) => r.region === region);
        const tr = doc.createElement('tr');
        tr.append(th(region, 'row'));
        for (const col of cols) {
          const td = doc.createElement('td');
          td.textContent = String(pivot.getColumnValue(members, col.id) ?? '—');
          tr.append(td);
        }
        body.append(tr);
      }
      table.replaceChildren(head, body);
    };

    pivot.onPivotResultColumnsChange((e) => {
      const li = doc.createElement('li');
      li.textContent = `${e.added.length} added, ${e.removed.length} removed`;
      log.element.append(li);
    });
    grid.subscribe(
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
      grid.setRows([
        ...grid.getState().rows,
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
