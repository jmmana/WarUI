import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  defineWarGrid,
  type ColumnDef,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const filterRows = Array.from({ length: 300 }, (_, i) => ({
  id: i + 1,
  product:
    [
      'Monitor',
      'Keyboard',
      'Café grinder',
      'Cable',
      'Écran',
      'Chair',
      'Desk lamp',
      '',
      null,
    ][(i * 5) % 9] ?? null,
  category: ['Office', 'Hardware', 'Kitchen'][i % 3]!,
  price: (i * 7919) % 500,
  shipped: new Date(
    Date.UTC(2024, i % 12, (i % 27) + 1, (i * 7) % 24),
  ).toISOString(),
}));
const filterColumns: ColumnDef<any>[] = [
  { id: 'id', header: 'Id', field: 'id', width: 70 },
  { id: 'product', header: 'Product', field: 'product', width: 180 },
  { id: 'category', header: 'Category', field: 'category', width: 130 },
  { id: 'price', header: 'Price', field: 'price', width: 110 },
  { id: 'shipped', header: 'Shipped (UTC)', field: 'shipped', width: 220 },
];
const toolbar = target.appendChild(document.createElement('div'));
const addField = (label: string, control: HTMLElement) => {
  const wrapper = toolbar.appendChild(document.createElement('label'));
  wrapper.append(label + ' ', control);
  return control;
};
const addToggle = (
  label: string,
  checked: boolean,
  onChange: (checked: boolean) => void,
) => {
  const box = document.createElement('input');
  box.type = 'checkbox';
  box.checked = checked;
  box.addEventListener('input', () => onChange(box.checked));
  addField(label, box);
  return box;
};
const addInput = (
  label: string,
  attributes: Record<string, string>,
  onInput: (value: string, box: HTMLInputElement) => void,
) => {
  const box = document.createElement('input');
  for (const [name, value] of Object.entries(attributes))
    box.setAttribute(name, value);
  box.addEventListener('input', () => onInput(box.value, box));
  addField(label, box);
  return box;
};
let cheap = false;
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Products';
warGrid.rowData = filterRows;
warGrid.columns = filterColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.filters = {
  external: {
    label: () => (cheap ? 'Price under 100' : undefined),
    test: (row) => row.price < 100,
    clear: () => (cheap = false),
  },
};
target.append(warGrid);
addToggle('Only cheap items', false, (on) => {
  cheap = on;
  warGrid.filterApi!.refresh();
});
addInput('Search', { type: 'search' }, (text) =>
  warGrid.filterApi!.setQuick(text),
);
`;

export default {
  featureId: 'GRID-A10-F19',
  title: 'External filters',
  description:
    'The application can supply its own predicate, driven by UI outside the grid such as dashboard toggles. The predicate is combined with the column filters and quick search. The grid is told to re-run it whenever the external state changes.',
  expectedBehavior:
    'The dashboard toggle outside the grid filters cheap items and combines with other filters.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'external.test',
      description: 'Application predicate.',
    },
    {
      kind: 'Option',
      name: 'external.label',
      description: 'Shown while active',
    },
    { kind: 'Option', name: 'undefined disables it.', description: '' },
    {
      kind: 'Method',
      name: 'refresh',
      description: 'Re-applies after outside changes.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let cheap = false;
    const { filters, demo } = mountFilterDemo(target, {
      external: {
        label: () => (cheap ? 'Price under 100' : undefined),
        test: (row) => row.price < 100,
        clear: () => (cheap = false),
      },
    });
    demo.toggle('Only cheap items', false, (on) => {
      cheap = on;
      filters.refresh();
    });
    demo.input('Search', { type: 'search' }, (text) => filters.setQuick(text));
  },
} satisfies Example;
