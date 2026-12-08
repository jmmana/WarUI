import { filterGroupedRows } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo, filterRows } from './_demo/filter-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  defineWarGrid,
  filterGroupedRows,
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
let minTotal = 0;
let maxPrice = 500;
let report = (_: string) => {};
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
  getRows: () => {
    const groups = filterGroupedRows(filterRows, {
      groupBy: (r) => r.category,
      test: (r) => r.price <= maxPrice,
      aggregate: (list) => list.reduce((sum, r) => sum + r.price, 0),
      testAggregate: (total) => total >= minTotal,
    });
    report(
      groups
        .map((g) => \`\${g.key}: \${g.rows.length} rows, \${g.total}\`)
        .join('; ') || 'no groups',
    );
    return groups.flatMap((g) => g.rows);
  },
};
target.append(warGrid, panel);
const totals = addOutput('Group totals', '');
report = (text) => (totals.textContent = text);
addInput('Max price', { type: 'number', value: '500' }, (text) => {
  maxPrice = Number(text);
  warGrid.refresh();
});
addInput('Min group total', { type: 'number', value: '0' }, (text) => {
  minTotal = Number(text);
  warGrid.refresh();
});
warGrid.refresh();
`;

export default {
  featureId: 'GRID-A10-F26',
  title: 'Filtering grouped data and aggregates',
  description:
    "Defines how filters interact with row grouping. Leaf rows are filtered first, then groups are rebuilt; empty groups are hidden; aggregates and counts reflect only filtered rows. Optionally, filters can target group-level aggregate values (a 'having'-style filter).",
  expectedBehavior:
    'Leaf filtering changes group totals, empty groups disappear and the total threshold hides small groups.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'filterGroupedRows',
      description:
        'Filters leaves, rebuilds groups, then filters by aggregate.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let minTotal = 0;
    let maxPrice = 500;
    let report = (_: string) => {};
    const { demo, redraw } = mountFilterDemo(
      target,
      {},
      {
        getRows: () => {
          const groups = filterGroupedRows(filterRows, {
            groupBy: (r) => r.category,
            test: (r) => r.price <= maxPrice,
            aggregate: (list) => list.reduce((sum, r) => sum + r.price, 0),
            testAggregate: (total) => total >= minTotal,
          });
          report(
            groups
              .map((g) => `${g.key}: ${g.rows.length} rows, ${g.total}`)
              .join('; ') || 'no groups',
          );
          return groups.flatMap((g) => g.rows);
        },
      },
    );
    const totals = demo.output('Group totals', '');
    report = (text) => (totals.textContent = text);
    demo.input('Max price', { type: 'number', value: '500' }, (text) => {
      maxPrice = Number(text);
      redraw();
    });
    demo.input('Min group total', { type: 'number', value: '0' }, (text) => {
      minTotal = Number(text);
      redraw();
    });
    redraw();
  },
} satisfies Example;
