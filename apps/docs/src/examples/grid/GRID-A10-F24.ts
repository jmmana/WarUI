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
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Products';
warGrid.rowData = filterRows;
warGrid.columns = filterColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.filters = {
  types: {
    near: (value, condition) =>
      Math.abs(Number(value) - Number(condition.value)) <= 25,
  },
};
target.append(warGrid);
const apply = (text: string) =>
  warGrid.filterApi!.setColumn(
    'price',
    text
      ? { field: 'price', type: 'near', op: 'near', value: Number(text) }
      : undefined,
  );
addInput('Price near', { type: 'number', value: '200' }, apply);
apply('200');
`;

export default {
  featureId: 'GRID-A10-F24',
  title: 'Custom filter type registration',
  description:
    "Developers can register their own filter types, such as a 'tag' filter or a geo-radius filter. A registered type provides its own operators, UI component, predicate and serializer, and plugs into chips, presets and the query builder. The filtering system stays extensible without forking.",
  expectedBehavior:
    'The custom "near" type keeps prices within 25 of the typed number.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'types',
      description: 'Registry of custom filter types.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { filters, demo } = mountFilterDemo(target, {
      types: {
        near: (value, condition) =>
          Math.abs(Number(value) - Number(condition.value)) <= 25,
      },
    });
    const apply = (text: string) =>
      filters.setColumn(
        'price',
        text
          ? { field: 'price', type: 'near', op: 'near', value: Number(text) }
          : undefined,
      );
    demo.input('Price near', { type: 'number', value: '200' }, apply);
    apply('200');
  },
} satisfies Example;
