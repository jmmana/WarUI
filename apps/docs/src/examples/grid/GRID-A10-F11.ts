import { createSetFilterModel } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createSetFilterModel,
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
const panel = target.appendChild(document.createElement('div'));
const addOutput = (label: string, initial = '', _title?: string) => {
  const result = panel.appendChild(document.createElement('output'));
  result.setAttribute('aria-label', label);
  result.value = initial;
  return result;
};
const addCode = (title: string, initial = '') => {
  const pre = panel.appendChild(document.createElement('pre'));
  pre.setAttribute('aria-label', title);
  pre.textContent = initial;
  return pre;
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
warGrid.filters = {};
target.append(warGrid, panel);
const values = createSetFilterModel();
const status = addOutput('Value list', 'Not loaded');
const window = addCode('Visible window');
let start = 0;
const draw = () => {
  window.textContent = values.getWindow(start, 50).join('\\n');
  status.textContent = \`\${values.getVisible().length} values, showing from \${start + 1}\`;
};
addButton('Load values', () => {
  status.textContent = 'Loading';
  void values
    .load(() =>
      Promise.resolve(
        Array.from(
          { length: 20000 },
          (_, i) => \`SKU-\${String(i).padStart(5, '0')}\`,
        ),
      ),
    )
    .then(draw);
});
addButton('Next 50', () => {
  start += 50;
  draw();
});
`;

export default {
  featureId: 'GRID-A10-F11',
  title: 'High-cardinality and async set filter values',
  description:
    'Set filters can virtualize long value lists and load distinct values asynchronously, for example from a server, with loading and error states. This keeps the menu fast with 100k distinct values or with remote data.',
  expectedBehavior:
    '20,000 values load asynchronously and only 50 are in the DOM at a time.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'load',
      description: 'Fetches distinct values asynchronously.',
    },
    {
      kind: 'Method',
      name: 'getWindow',
      description: 'Renders only part of a long list.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { demo } = mountFilterDemo(target);
    const values = createSetFilterModel();
    const status = demo.output('Value list', 'Not loaded');
    const window = demo.code('Visible window');
    let start = 0;
    const draw = () => {
      window.textContent = values.getWindow(start, 50).join('\n');
      status.textContent = `${values.getVisible().length} values, showing from ${start + 1}`;
    };
    demo.button('Load values', () => {
      status.textContent = 'Loading';
      void values
        .load(() =>
          Promise.resolve(
            Array.from(
              { length: 20000 },
              (_, i) => `SKU-${String(i).padStart(5, '0')}`,
            ),
          ),
        )
        .then(draw);
    });
    demo.button('Next 50', () => {
      start += 50;
      draw();
    });
  },
} satisfies Example;
