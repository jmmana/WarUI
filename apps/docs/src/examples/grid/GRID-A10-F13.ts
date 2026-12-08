import { matchCondition } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  defineWarGrid,
  matchCondition,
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
const toolbar = target.appendChild(document.createElement('div'));
const addField = (label: string, control: HTMLElement) => {
  const wrapper = toolbar.appendChild(document.createElement('label'));
  wrapper.append(label + ' ', control);
  return control;
};
const addSelect = (
  label: string,
  choices: readonly (readonly [string, string])[],
  onChange: (value: string) => void,
  initial?: string,
) => {
  const list = document.createElement('select');
  for (const [value, text] of choices)
    list.appendChild(
      Object.assign(document.createElement('option'), {
        value,
        textContent: text,
      }),
    );
  if (initial !== undefined) list.value = initial;
  list.addEventListener('change', () => onChange(list.value));
  addField(label, list);
  return list;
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
const ops = [
  'blank',
  'notBlank',
  'equals',
  'notEqual',
  'contains',
  'notContains',
];
addCode('Operator on blank values').textContent = ops
  .map(
    (op) =>
      \`\${op.padEnd(12)} \${[null, undefined, NaN, ''].map((value) => matchCondition(value, { field: 'x', type: 'text', op, value: 'a' })).join(' ')}\`,
  )
  .join('\\n');
addSelect(
  'Filter product by',
  ops.map((op) => [op, op] as const),
  (op) =>
    warGrid.filterApi!.setColumn('product', {
      field: 'product',
      type: 'text',
      op,
      value: 'a',
    }),
);
`;

export default {
  featureId: 'GRID-A10-F13',
  title: 'Defined null and missing-value semantics',
  description:
    "Documents and demonstrates how every operator treats null, undefined, NaN, empty strings and missing fields. Each operator's behaviour is configurable through a single nullHandling policy. Predictable null handling prevents silent data loss in filtered views.",
  expectedBehavior:
    'The table shows how each operator treats null, undefined, NaN and empty text.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'matchCondition',
      description: 'The documented rule for every operator.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { filters, demo } = mountFilterDemo(target);
    const ops = [
      'blank',
      'notBlank',
      'equals',
      'notEqual',
      'contains',
      'notContains',
    ];
    demo.code('Operator on blank values').textContent = ops
      .map(
        (op) =>
          `${op.padEnd(12)} ${[null, undefined, NaN, ''].map((value) => matchCondition(value, { field: 'x', type: 'text', op, value: 'a' })).join(' ')}`,
      )
      .join('\n');
    demo.select(
      'Filter product by',
      ops.map((op) => [op, op] as const),
      (op) =>
        filters.setColumn('product', {
          field: 'product',
          type: 'text',
          op,
          value: 'a',
        }),
    );
  },
} satisfies Example;
