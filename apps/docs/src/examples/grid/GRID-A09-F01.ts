import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Employee {
  id: number;
  name: string;
  department: string;
  salary: number;
  startDate: string;
}

const names = [
  'Ada',
  'Boris',
  'Carla',
  'Dmitri',
  'Elena',
  'Farid',
  'Greta',
  'Hugo',
  'Ines',
  'Jamal',
];
const departments = ['Sales', 'Support', 'Engineering', 'Finance', 'Legal'];
const employees: Employee[] = Array.from({ length: 500 }, (_, i) => ({
  id: i + 1,
  name: `${names[i % 10]} ${String.fromCharCode(65 + ((i * 7) % 26))}${i + 1}`,
  department: departments[(i * 3) % 5] ?? 'Sales',
  salary: 30000 + ((i * 7919) % 50) * 1000 + i,
  startDate: `20${10 + ((i * 5) % 14)}-${String(1 + ((i * 7) % 12)).padStart(2, '0')}-${String(1 + ((i * 11) % 28)).padStart(2, '0')}`,
}));
const labels: Record<string, string> = {
  name: 'Name',
  department: 'Department',
  salary: 'Salary',
  startDate: 'Start Date',
};
const ids = Object.keys(labels) as (keyof Employee)[];

const source = `const api = createGrid({
  rows, getRowId: (row) => row.id,
  defaultColDef: { sortable: true },
  columns: [
    { id: 'name', field: 'name' },
    { id: 'salary', field: 'salary', sortable: false },
  ],
});
api.on('sortChanged', ({ sort }) => console.log(sort));
api.toggleSort('name');      // [{ columnId: 'name', direction: 'asc' }]
api.toggleSort('name');      // direction 'desc'
api.toggleSort('salary');    // false: not sortable, sort unchanged
api.getAriaSort('name');     // 'descending'
api.setSort([]);             // reset`;

export default {
  featureId: 'GRID-A09-F01',
  title: 'Single-column sorting by header click',
  description:
    'Clicking a sortable header sorts by that column, a second click reverses it and a click on another header replaces the sort.',
  expectedBehavior:
    'Clicking Salary sorts ascending with an up arrow, clicking it again sorts descending, and clicking Name replaces the Salary sort. A non-sortable header ignores clicks and shows no button.',
  controls: [
    {
      name: 'defaultSortable',
      label: 'defaultColDef.sortable',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'salarySortable',
      label: 'Salary column sortable',
      type: 'checkbox',
      default: true,
    },
  ],
  api: [
    {
      kind: 'Option',
      name: 'columns[].sortable',
      description: 'Enables header-click sorting for one column.',
    },
    {
      kind: 'Option',
      name: 'defaultColDef.sortable',
      description: 'Default for columns that do not set sortable.',
    },
    {
      kind: 'Method',
      name: 'toggleSort',
      description:
        'Applies a header click. Returns false for a non-sortable column.',
    },
    {
      kind: 'Method',
      name: 'getSortModel',
      description: 'Returns the ordered sort keys.',
    },
    {
      kind: 'Method',
      name: 'getAriaSort',
      description: 'Returns the aria-sort value for a column.',
    },
    {
      kind: 'Event',
      name: 'sortChanged',
      description: 'Fires when the sort model changes.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const grid = createGrid<Employee>({
      batching: 'sync',
      rows: employees,
      getRowId: (row) => row.id,
      defaultColDef: { sortable: values['defaultSortable'] === true },
      columns: ids.map((id) => ({
        id,
        field: id,
        header: labels[id] ?? id,
        width: id === 'id' ? 80 : 170,
        ...(id === 'salary' && { sortable: values['salarySortable'] === true }),
      })),
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Employees',
      selection: 'none',
      editable: [],
    });
    const status = demo.output('Sort status', 'Not sorted', 'Sort result');
    const sync = () => {
      const [key] = grid.getSortModel();
      status.value = key
        ? `Sorted by ${labels[key.columnId]}, ${key.direction === 'asc' ? 'ascending' : 'descending'}`
        : 'Not sorted';
    };
    grid.subscribe((s) => s.query.sort, sync);
    demo.button('Reset sort', () => grid.setSort([]));
    sync();
  },
} satisfies Example;
