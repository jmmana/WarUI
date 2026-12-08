import { filterDepth } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  defineWarGrid,
  filterDepth,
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
const panel = target.appendChild(document.createElement('div'));
const addCode = (title: string, initial = '') => {
  const pre = panel.appendChild(document.createElement('pre'));
  pre.setAttribute('aria-label', title);
  pre.textContent = initial;
  return pre;
};
const addOutput = (label: string, initial = '', _title?: string) => {
  const result = panel.appendChild(document.createElement('output'));
  result.setAttribute('aria-label', label);
  result.value = initial;
  return result;
};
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
warGrid.filters = { maxDepth: 3 };
target.append(warGrid, panel);
type Node = Parameters<NonNullable<typeof warGrid.filterApi>['setAdvanced']>[0];
let tree: Node = {
  join: 'and',
  items: [{ field: 'category', type: 'text', op: 'equals', value: 'Office' }],
};
const view = addCode('Query tree');
const status = addOutput('Builder status', 'ok');
const apply = (next: Node) => {
  try {
    warGrid.filterApi!.setAdvanced(next);
    tree = next;
    view.textContent = JSON.stringify(next, null, 2);
    status.textContent = \`depth \${filterDepth(next!)}\`;
  } catch (error) {
    status.textContent = (error as Error).message;
  }
};
addButton('Add price > 250', () =>
  apply({
    join: 'and',
    items: [
      tree!,
      { field: 'price', type: 'number', op: 'greaterThan', value: 250 },
    ],
  }),
);
addButton('Or Kitchen', () =>
  apply({
    join: 'or',
    items: [
      tree!,
      { field: 'category', type: 'text', op: 'equals', value: 'Kitchen' },
    ],
  }),
);
addButton('Negate', () => apply({ join: 'and', not: true, items: [tree!] }));
apply(tree);
`;

export default {
  featureId: 'GRID-A10-F23',
  title: 'Visual nested query builder',
  description:
    'Conditions compose into nested AND/OR groups across columns, with NOT and a depth limit.',
  expectedBehavior:
    'Adding conditions, nesting and negating groups changes the rows; the tree is shown.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'setAdvanced',
      description: 'Applies a nested AND, OR, NOT tree.',
    },
    { kind: 'Option', name: 'maxDepth', description: 'Nesting limit.' },
    { kind: 'Method', name: 'filterDepth', description: 'Depth of a tree.' },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { filters, demo } = mountFilterDemo(target, { maxDepth: 3 });
    type Node = Parameters<typeof filters.setAdvanced>[0];
    let tree: Node = {
      join: 'and',
      items: [
        { field: 'category', type: 'text', op: 'equals', value: 'Office' },
      ],
    };
    const view = demo.code('Query tree');
    const status = demo.output('Builder status', 'ok');
    const apply = (next: Node) => {
      try {
        filters.setAdvanced(next);
        tree = next;
        view.textContent = JSON.stringify(next, null, 2);
        status.textContent = `depth ${filterDepth(next!)}`;
      } catch (error) {
        status.textContent = (error as Error).message;
      }
    };
    demo.button('Add price > 250', () =>
      apply({
        join: 'and',
        items: [
          tree!,
          { field: 'price', type: 'number', op: 'greaterThan', value: 250 },
        ],
      }),
    );
    demo.button('Or Kitchen', () =>
      apply({
        join: 'or',
        items: [
          tree!,
          { field: 'category', type: 'text', op: 'equals', value: 'Kitchen' },
        ],
      }),
    );
    demo.button('Negate', () =>
      apply({ join: 'and', not: true, items: [tree!] }),
    );
    apply(tree);
  },
} satisfies Example;
