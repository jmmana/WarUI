import { renderHighlighted } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  defineWarGrid,
  renderHighlighted,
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
let query = '';
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Products';
warGrid.rowData = filterRows;
warGrid.columns = filterColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.filters = {};
warGrid.viewOptions = {
  renderCell: (host, _row, columnId, value) => {
    if (columnId !== 'product' && columnId !== 'category') return false;
    renderHighlighted(host, String(value ?? ''), query);
    return true;
  },
};
target.append(warGrid);
addInput('Search', { type: 'search' }, (text) => {
  query = text;
  warGrid.filterApi!.setQuick(text);
});
`;

export default {
  featureId: 'GRID-A10-F17',
  title: 'Search match highlighting',
  description:
    "Highlights the matched substrings of the quick search or a text filter inside the visible cells, with an optional 'next/previous match' navigator. Highlighting explains why each row matched.",
  expectedBehavior:
    'Matches of the search are highlighted in the visible cells.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'renderHighlighted',
      description: 'Wraps matches in mark elements without parsing HTML.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let query = '';
    const { filters, demo } = mountFilterDemo(
      target,
      {},
      {
        renderCell: (host, _row, columnId, value) => {
          if (columnId !== 'product' && columnId !== 'category') return false;
          renderHighlighted(host, String(value ?? ''), query);
          return true;
        },
      },
    );
    demo.input('Search', { type: 'search' }, (text) => {
      query = text;
      filters.setQuick(text);
    });
  },
} satisfies Example;
