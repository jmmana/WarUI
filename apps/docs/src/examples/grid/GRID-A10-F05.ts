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
const addButton = (
  label: string,
  run: () => void,
  _options?: { primary?: boolean; pressed?: boolean },
) => {
  const element = toolbar.appendChild(document.createElement('button'));
  element.type = 'button';
  element.textContent = label;
  element.addEventListener('click', run);
  return element;
};
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Products';
warGrid.rowData = filterRows;
warGrid.columns = filterColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.filters = {};
target.append(warGrid);
for (const [label, op] of [
  ['Blank products', 'blank'],
  ['Not blank', 'notBlank'],
])
  addButton(label!, () =>
    warGrid.filterApi!.setColumn('product', {
      field: 'product',
      type: 'text',
      op: op!,
    }),
  );
addButton('Clear', () => warGrid.filterApi!.clear());
`;

export default {
  featureId: 'GRID-A10-F05',
  title: 'Blank and not-blank operators',
  description:
    "Adds the operators blank and notBlank to the text, number, date and set filters. Neither operator takes a value input. 'Blank' is precisely defined so that users can reliably find missing data.",
  expectedBehavior:
    'Blank lists rows without a product; Not blank lists the rest.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'op',
      description: 'blank and notBlank take no value.',
    },
    {
      kind: 'Method',
      name: 'isBlankValue',
      description: 'null, undefined, NaN or spaces.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { filters, demo } = mountFilterDemo(target);
    for (const [label, op] of [
      ['Blank products', 'blank'],
      ['Not blank', 'notBlank'],
    ])
      demo.button(label!, () =>
        filters.setColumn('product', {
          field: 'product',
          type: 'text',
          op: op!,
        }),
      );
    demo.button('Clear', () => filters.clear());
  },
} satisfies Example;
