import { createDynamicColumns, createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

type Row = Record<string, string | number>;

const months = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const source = `const columns = createDynamicColumns({
  columnDefs: [{ colId: 'name' }, { colId: 'jan' }],
  maintainColumnOrder: true,
  onColumnsChanged: ({ added, removed }) => log(added, removed),
});
columns.setColumnDefs([...defs, { colId: 'feb' }]); // widths and sort are kept`;

export default {
  featureId: 'GRID-A03-F11',
  title: 'Dynamic columns at runtime',
  description:
    'Supply new column definitions at runtime. Columns whose colId stays keep their width, sort and filter, and removed columns release their state.',
  expectedBehavior:
    'Extending the range appends month columns. Columns with an unchanged colId keep their width and sort. With maintainColumnOrder on, the order the user dragged is retained.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'setColumnDefs(defs)',
      description: 'Replaces definitions, keeping state per colId.',
    },
    {
      kind: 'Option',
      name: 'maintainColumnOrder',
      description: 'Keeps the dragged order of remaining columns.',
    },
    {
      kind: 'Callback',
      name: 'onColumnsChanged',
      description: 'Reports added, removed and renamed colIds.',
    },
    {
      kind: 'Method',
      name: 'getColumnState()',
      description: 'Width, sort, pin and filter per column.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    let janName = 'Jan';
    const labels = ['Revenue', 'Cost', 'Margin', 'Tax', 'Refunds', 'Net'];
    const data: Row[] = labels.map((label, r) => {
      const row: Row = { name: label };
      months.forEach((m, i) => {
        row[m.toLowerCase()] = ((r * 7 + i * 13) % 50) * 10 + 100;
      });
      return row;
    });
    const build = (count: number) => [
      { colId: 'name', headerName: 'Name', width: 120 },
      ...months.slice(0, count).map((m) => ({
        colId: m.toLowerCase(),
        headerName: m === 'Jan' ? janName : m,
        width: 80,
      })),
    ];
    let keep = false;
    let monthCount = 3;
    const demo = mountGridDemo(target, {
      data,
      columns: [],
      gridOptions: { getRowId: (row: Row) => String(row.name) },
      label: 'Monthly report',
      height: 260,
      selection: 'none',
      editable: [],
    });
    const changes = demo.output('Column changes', '', 'Column changes');
    const state = demo.code('Column state');
    const columns = createDynamicColumns({
      columnDefs: build(3),
      get maintainColumnOrder() {
        return keep;
      },
      announce: (message) => {
        changes.value = message;
      },
      onColumnsChanged: ({ added, removed }) => {
        changes.value = `Added: ${added.join(', ') || 'none'}. Removed: ${removed.join(', ') || 'none'}`;
      },
    });
    const draw = () => {
      const states = columns.getColumnState();
      const next = createGrid<Row>({
        batching: 'sync',
        rows: data,
        columns: states.map((s) => ({
          id: s.colId,
          field: s.colId,
          header: columns.getHeaderName(s.colId),
          width: s.width,
        })),
        getRowId: (row) => String(row.name),
        defaultColDef: { sortable: true },
      });
      const sorted = states.find((s) => s.sort);
      if (sorted?.sort)
        next.setSort([{ columnId: sorted.colId, direction: sorted.sort }]);
      demo.setGrid(next);
      state.textContent = states
        .map(
          (s) => `${s.colId}: width ${s.width}${s.sort ? `, ${s.sort}` : ''}`,
        )
        .join('\n');
    };
    demo
      .input(
        'Month range',
        { type: 'range', min: '1', max: '12', value: '3' },
        () => undefined,
      )
      .addEventListener('change', (event) => {
        monthCount = Number((event.target as HTMLInputElement).value);
        columns.setColumnDefs(build(monthCount));
        draw();
      });
    demo.toggle('maintainColumnOrder', false, (on) => {
      keep = on;
    });
    demo.button('Widen Jan', () => {
      columns.setColumnWidth('jan', 200);
      draw();
    });
    demo.button('Sort by Jan', () => {
      columns.setSort('jan', 'asc');
      draw();
    });
    demo.button('Move name to end', () => {
      columns.moveColumn('name', columns.getColumnCount() - 1);
      draw();
    });
    demo.button('Rename Jan header', () => {
      janName = 'January';
      columns.setColumnDefs(build(monthCount));
      draw();
    });
    demo.button('Reset column state', () => {
      columns.resetColumnState();
      draw();
    });
    draw();
  },
} satisfies Example;
