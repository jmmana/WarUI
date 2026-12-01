import { createGrid, type SortCycleStep } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

interface Sale {
  id: number;
  region: string;
  rep: string;
  revenue: number;
}

const regions = ['North', 'South', 'East', 'West'];
const sales: Sale[] = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  region: regions[(i * 5) % 4] ?? 'North',
  rep: `Rep ${String.fromCharCode(65 + ((i * 7) % 12))}`,
  revenue: 1000 + ((i * 7919) % 97) * 100,
}));
const labels: Record<string, string> = {
  region: 'Region',
  rep: 'Rep',
  revenue: 'Revenue',
};
const ids = Object.keys(labels) as (keyof Sale)[];
const presets: Record<string, SortCycleStep[] | undefined> = {
  'asc-desc-none': ['asc', 'desc', null],
  'desc-asc-none': ['desc', 'asc', null],
  'asc-desc': ['asc', 'desc'],
  'desc-asc': ['desc', 'asc'],
  default: undefined,
};
const options = [
  { value: 'asc-desc-none', label: 'asc, desc, none' },
  { value: 'desc-asc-none', label: 'desc, asc, none' },
  { value: 'asc-desc', label: 'asc, desc' },
  { value: 'desc-asc', label: 'desc, asc' },
];

const source = `const api = createGrid({
  rows, getRowId: (row) => row.id,
  defaultColDef: { sortable: true },
  sortingOrder: ['asc', 'desc', null],
  columns: [
    { id: 'rep', field: 'rep' },
    { id: 'revenue', field: 'revenue', sortingOrder: ['desc', 'asc'] },
  ],
});
api.getNextSort('revenue'); // 'desc'
api.toggleSort('revenue');  // desc, then asc, then desc again
api.toggleSort('rep');      // asc, desc, then unsorted: original order`;

export default {
  featureId: 'GRID-A09-F02',
  title: 'Configurable tri-state sort cycle',
  description:
    'Headers cycle through ascending, descending and unsorted by default. The cycle can be changed for the grid or for one column.',
  expectedBehavior:
    'With the default cycle the third click restores the original order. Revenue with desc then asc starts descending and alternates without an unsorted step. The next-state indicator updates after each click.',
  controls: [
    {
      name: 'globalOrder',
      label: 'Global sortingOrder',
      type: 'select',
      default: 'asc-desc-none',
      options,
    },
    {
      name: 'revenueOrder',
      label: 'Revenue sortingOrder',
      type: 'select',
      default: 'default',
      options: [{ value: 'default', label: 'inherit global' }, ...options],
    },
  ],
  api: [
    {
      kind: 'Option',
      name: 'sortingOrder',
      description: "Header-click cycle. Defaults to ['asc', 'desc', null].",
    },
    {
      kind: 'Option',
      name: 'columns[].sortingOrder',
      description: 'Overrides the grid cycle for one column.',
    },
    {
      kind: 'Method',
      name: 'getNextSort',
      description: 'Returns the state the next click produces.',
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
    const doc = target.ownerDocument;
    const order = presets[String(values['revenueOrder'])];
    const grid = createGrid<Sale>({
      batching: 'sync',
      rows: sales,
      getRowId: (row) => row.id,
      defaultColDef: { sortable: true },
      sortingOrder: presets[String(values['globalOrder'])] ?? [
        'asc',
        'desc',
        null,
      ],
      columns: ids.map((id) => ({
        id,
        field: id,
        ...(id === 'revenue' && order && { sortingOrder: order }),
      })),
    });
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Sort status');
    const next = doc.createElement('p');
    next.setAttribute('aria-label', 'Next state');
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Sales');
    const word = (step: SortCycleStep) =>
      step === 'asc' ? 'ascending' : step === 'desc' ? 'descending' : 'none';
    let last = 'revenue';

    const render = () => {
      const head = doc.createElement('tr');
      for (const id of ids) {
        const th = doc.createElement('th');
        th.scope = 'col';
        const state = grid.getAriaSort(id);
        th.setAttribute('aria-sort', state);
        const button = doc.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-label', `Sort by ${labels[id]}`);
        button.append(
          `${labels[id]}${state === 'ascending' ? ' ▲' : state === 'descending' ? ' ▼' : ''}`,
        );
        button.addEventListener('click', () => {
          last = id;
          grid.toggleSort(id);
          const [key] = grid.getSortModel();
          status.textContent = key
            ? `${labels[id]}, sorted ${word(key.direction)}`
            : `${labels[id]}, not sorted`;
          render();
        });
        th.append(button);
        head.append(th);
      }
      const body = grid.getVisibleRows().map((row) => {
        const tr = doc.createElement('tr');
        for (const id of ids) {
          const td = doc.createElement('td');
          td.textContent = String(row[id]);
          tr.append(td);
        }
        return tr;
      });
      table.replaceChildren(head, ...body);
      const step = grid.getNextSort(last);
      next.textContent = `Next click on ${labels[last]}: ${step === null ? 'not sorted' : word(step)}`;
    };
    target.append(status, next, table);
    render();
  },
} satisfies Example;
