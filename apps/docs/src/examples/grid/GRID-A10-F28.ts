import { createIncrementalSearch } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo, filterRows } from './_demo/filter-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createIncrementalSearch,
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
const big = Array.from({ length: 100000 }, (_, i) => ({
  ...filterRows[i % filterRows.length]!,
  id: i + 1,
}));
const search = createIncrementalSearch(
  big,
  (r) => \`\${r.product} \${r.category} \${r.id}\`,
);
let shown = big;
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Products';
warGrid.rowData = big;
warGrid.columns = filterColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.filters = {};
warGrid.viewOptions = {
  getRows: () => shown,
};
target.append(warGrid, panel);
const timing = addOutput('Timing', 'Type to search 100,000 rows');
addInput('Search', { type: 'search' }, (text) => {
  const result = search(text);
  shown = [...result.rows];
  warGrid.refresh();
  timing.textContent = \`scanned \${result.scanned}, matched \${shown.length}, \${result.ms.toFixed(1)} ms\`;
});
`;

export default {
  featureId: 'GRID-A10-F28',
  title: 'Large-dataset filter performance and responsiveness',
  description:
    'Folded text is cached once and a search that extends the previous one only scans the previous result. Timings are measured, not promised.',
  expectedBehavior: 'Each extra character scans fewer of the 100,000 rows.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createIncrementalSearch',
      description:
        'Narrows the previous result and reports rows scanned and time.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const big = Array.from({ length: 100000 }, (_, i) => ({
      ...filterRows[i % filterRows.length]!,
      id: i + 1,
    }));
    const search = createIncrementalSearch(
      big,
      (r) => `${r.product} ${r.category} ${r.id}`,
    );
    let shown = big;
    const { demo, redraw } = mountFilterDemo(
      target,
      {},
      { getRows: () => shown },
      big,
    );
    const timing = demo.output('Timing', 'Type to search 100,000 rows');
    demo.input('Search', { type: 'search' }, (text) => {
      const result = search(text);
      shown = [...result.rows];
      redraw();
      timing.textContent = `scanned ${result.scanned}, matched ${shown.length}, ${result.ms.toFixed(1)} ms`;
    });
  },
} satisfies Example;
