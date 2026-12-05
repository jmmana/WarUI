import { createDynamicColumns } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
    const doc = target.ownerDocument;
    const range = doc.createElement('input');
    range.type = 'range';
    range.min = '1';
    range.max = '12';
    range.value = '3';
    const rangeLabel = doc.createElement('label');
    rangeLabel.append('Month range ', range);
    const keep = doc.createElement('input');
    keep.type = 'checkbox';
    const keepLabel = doc.createElement('label');
    keepLabel.append(keep, ' maintainColumnOrder');
    const rename = doc.createElement('button');
    rename.type = 'button';
    rename.textContent = 'Rename Jan header';
    const reset = doc.createElement('button');
    reset.type = 'button';
    reset.textContent = 'Reset column state';
    const wider = doc.createElement('button');
    wider.type = 'button';
    wider.textContent = 'Widen Jan';
    const sortJan = doc.createElement('button');
    sortJan.type = 'button';
    sortJan.textContent = 'Sort by Jan';
    const moveLast = doc.createElement('button');
    moveLast.type = 'button';
    moveLast.textContent = 'Move name to end';
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Column changes');
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Monthly report');
    let janName = 'Jan';

    const build = (count: number) => [
      { colId: 'name', headerName: 'Name', width: 120 },
      ...months.slice(0, count).map((m) => ({
        colId: m.toLowerCase(),
        headerName: m === 'Jan' ? janName : m,
        width: 80,
      })),
    ];
    const columns = createDynamicColumns({
      columnDefs: build(3),
      get maintainColumnOrder() {
        return keep.checked;
      },
      announce: (message) => {
        status.textContent = message;
      },
      onColumnsChanged: ({ added, removed }) => {
        status.textContent = `Added: ${added.join(', ') || 'none'}. Removed: ${removed.join(', ') || 'none'}`;
      },
    });
    const draw = () => {
      table.setAttribute('aria-colcount', String(columns.getColumnCount()));
      const head = doc.createElement('tr');
      const body = doc.createElement('tr');
      for (const s of columns.getColumnState()) {
        const th = doc.createElement('th');
        th.scope = 'col';
        th.textContent = columns.getHeaderName(s.colId);
        th.style.width = `${s.width}px`;
        th.dataset.colId = s.colId;
        th.dataset.width = String(s.width);
        if (s.sort)
          th.setAttribute(
            'aria-sort',
            s.sort === 'asc' ? 'ascending' : 'descending',
          );
        head.append(th);
        const td = doc.createElement('td');
        td.textContent =
          s.colId === 'name' ? 'Revenue' : String(s.colId.length * 100);
        body.append(td);
      }
      table.replaceChildren(head, body);
    };
    range.addEventListener('change', () => {
      columns.setColumnDefs(build(Number(range.value)));
      draw();
    });
    rename.addEventListener('click', () => {
      janName = 'January';
      columns.setColumnDefs(build(Number(range.value)));
      draw();
    });
    reset.addEventListener('click', () => {
      columns.resetColumnState();
      draw();
    });
    wider.addEventListener('click', () => {
      columns.setColumnWidth('jan', 200);
      draw();
    });
    sortJan.addEventListener('click', () => {
      columns.setSort('jan', 'asc');
      draw();
    });
    moveLast.addEventListener('click', () => {
      columns.moveColumn('name', columns.getColumnCount() - 1);
      draw();
    });
    draw();
    target.append(
      rangeLabel,
      keepLabel,
      wider,
      sortJan,
      moveLast,
      rename,
      reset,
      status,
      table,
    );
  },
} satisfies Example;
