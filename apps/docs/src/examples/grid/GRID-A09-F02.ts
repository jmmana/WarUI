import { createGrid, type SortCycleStep } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Sale {
  id: number;
  region: string;
  rep: string;
  revenue: number;
}

const regions = ['North', 'South', 'East', 'West'];
const sales: Sale[] = Array.from({ length: 500 }, (_, i) => ({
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
        header: labels[id] ?? id,
        width: 170,
        ...(id === 'revenue' && order && { sortingOrder: order }),
      })),
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Sales',
      selection: 'none',
      editable: [],
    });
    const status = demo.output('Sort status', '', 'Sort result');
    const next = demo.output('Next state', '', 'Next sort step');
    const word = (step: SortCycleStep) =>
      step === 'asc' ? 'ascending' : step === 'desc' ? 'descending' : 'none';
    let last = 'revenue';
    const show = () => {
      const step = grid.getNextSort(last);
      next.value = `Next click on ${labels[last]}: ${step === null ? 'not sorted' : word(step)}`;
    };
    // The helper's header click calls grid.toggleSort; read the result from the model.
    let previous = '';
    grid.subscribe(
      (s) => s.query.sort,
      () => {
        const [key] = grid.getSortModel();
        const id = key?.columnId ?? last;
        if (key) last = id;
        else if (previous) last = previous;
        previous = key?.columnId ?? previous;
        status.value = key
          ? `${labels[id]}, sorted ${word(key.direction)}`
          : `${labels[last]}, not sorted`;
        show();
      },
    );
    show();
  },
} satisfies Example;
