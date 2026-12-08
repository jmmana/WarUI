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
let threshold: number | undefined = 0.7;
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Products';
warGrid.rowData = filterRows;
warGrid.columns = filterColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.filters = {
  fuzzyThreshold: () => threshold,
  quickFields: ['product'],
};
target.append(warGrid);
const box = addInput('Search', { type: 'search', value: 'moniotr' }, (text) =>
  warGrid.filterApi!.setQuick(text),
);
addToggle('Fuzzy', true, (on) => {
  threshold = on ? 0.7 : undefined;
  warGrid.refresh();
});
warGrid.filterApi!.setQuick(box.value);
`;

export default {
  featureId: 'GRID-A10-F18',
  title: 'Fuzzy search',
  description:
    'Optional fuzzy matching for quick search tolerates typos and transpositions, governed by a threshold. Rows can optionally be ranked by match score. This helps users find records when they do not know the exact spelling.',
  expectedBehavior: '"moniotr" still finds Monitor with fuzzy search on.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'fuzzyThreshold',
      description: 'Minimum score for quick search.',
    },
    {
      kind: 'Method',
      name: 'fuzzyScore',
      description: '1 exact, lower with typos.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let threshold: number | undefined = 0.7;
    const { filters, demo, redraw } = mountFilterDemo(target, {
      fuzzyThreshold: () => threshold,
      quickFields: ['product'],
    });
    const box = demo.input(
      'Search',
      { type: 'search', value: 'moniotr' },
      (text) => filters.setQuick(text),
    );
    demo.toggle('Fuzzy', true, (on) => {
      threshold = on ? 0.7 : undefined;
      redraw();
    });
    filters.setQuick(box.value);
  },
} satisfies Example;
