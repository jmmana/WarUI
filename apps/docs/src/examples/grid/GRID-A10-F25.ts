import { filterTreeRows } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo, filterRows } from './_demo/filter-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  defineWarGrid,
  filterTreeRows,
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
const nodes = filterRows.slice(0, 40).map((row) => ({
  ...row,
  product:
    row.id <= 5 ? \`Folder \${row.id}\` : \`\${row.product || 'item'} \${row.id}\`,
}));
let children = false;
let query = '';
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Products';
warGrid.rowData = nodes;
warGrid.columns = filterColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.filters = {};
warGrid.viewOptions = {
  getRows: () =>
    filterTreeRows(nodes, {
      getId: (r) => r.id,
      getParentId: (r) => (r.id <= 5 ? null : (r.id % 5) + 1),
      includeChildren: children,
      test: (r) => r.product.toLowerCase().includes(query),
    }),
};
target.append(warGrid);
addInput('Search tree', { type: 'search' }, (text) => {
  query = text.toLowerCase();
  warGrid.refresh();
});
addToggle('Include children', false, (on) => {
  children = on;
  warGrid.refresh();
});
`;

export default {
  featureId: 'GRID-A10-F25',
  title: 'Filtering tree data',
  description:
    'Defines filtering for hierarchical rows. Ancestors of matching rows are kept so that the context is visible, matching parents can optionally show all their descendants, and auto-expand reveals matches. This avoids orphaned results and invisible hits.',
  expectedBehavior: 'Searching a file keeps its folder visible.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'filterTreeRows',
      description: 'Keeps matches and their ancestors.',
    },
    {
      kind: 'Option',
      name: 'includeChildren',
      description: 'Also keeps descendants.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const nodes = filterRows.slice(0, 40).map((row) => ({
      ...row,
      product:
        row.id <= 5 ? `Folder ${row.id}` : `${row.product || 'item'} ${row.id}`,
    }));
    let children = false;
    let query = '';
    const { demo, redraw } = mountFilterDemo(
      target,
      {},
      {
        getRows: () =>
          filterTreeRows(nodes, {
            getId: (r) => r.id,
            getParentId: (r) => (r.id <= 5 ? null : (r.id % 5) + 1),
            includeChildren: children,
            test: (r) => r.product.toLowerCase().includes(query),
          }),
      },
      nodes,
    );
    demo.input('Search tree', { type: 'search' }, (text) => {
      query = text.toLowerCase();
      redraw();
    });
    demo.toggle('Include children', false, (on) => {
      children = on;
      redraw();
    });
  },
} satisfies Example;
