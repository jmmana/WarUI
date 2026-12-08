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
warGrid.filters = { maxConditions: 3 };
target.append(warGrid, panel);
let join: 'and' | 'or' = 'and';
const items = [
  { field: 'price', type: 'number', op: 'greaterThan', value: 100 },
  { field: 'price', type: 'number', op: 'lessThan', value: 200 },
];
const message = addOutput('Condition status', '2 conditions');
const apply = () => {
  try {
    warGrid.filterApi!.setColumn('price', { join, items: [...items] });
    message.textContent = \`\${items.length} conditions, \${join}\`;
  } catch (error) {
    items.pop();
    message.textContent = (error as Error).message;
  }
};
addSelect(
  'Join',
  [
    ['and', 'AND'],
    ['or', 'OR'],
  ],
  (value) => {
    join = value as 'and';
    apply();
  },
);
addButton('Add equals 0', () => {
  items.push({ field: 'price', type: 'number', op: 'equals', value: 0 });
  apply();
});
apply();
`;

export default {
  featureId: 'GRID-A10-F08',
  title: 'Multiple conditions per column with AND/OR',
  description:
    "A single column filter can hold several conditions combined with AND or OR, up to a configurable maximum. This covers common needs such as 'less than 10 OR greater than 90' without opening the query builder.",
  expectedBehavior:
    'Two price conditions combine with AND or OR; a fourth is refused.',
  status: 'experimental',
  controls: [],
  api: [
    { kind: 'Option', name: 'join', description: 'and or or.' },
    {
      kind: 'Option',
      name: 'maxConditions',
      description: 'Upper limit per column.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { filters, demo } = mountFilterDemo(target, { maxConditions: 3 });
    let join: 'and' | 'or' = 'and';
    const items = [
      { field: 'price', type: 'number', op: 'greaterThan', value: 100 },
      { field: 'price', type: 'number', op: 'lessThan', value: 200 },
    ];
    const message = demo.output('Condition status', '2 conditions');
    const apply = () => {
      try {
        filters.setColumn('price', { join, items: [...items] });
        message.textContent = `${items.length} conditions, ${join}`;
      } catch (error) {
        items.pop();
        message.textContent = (error as Error).message;
      }
    };
    demo.select(
      'Join',
      [
        ['and', 'AND'],
        ['or', 'OR'],
      ],
      (value) => {
        join = value as 'and';
        apply();
      },
    );
    demo.button('Add equals 0', () => {
      items.push({ field: 'price', type: 'number', op: 'equals', value: 0 });
      apply();
    });
    apply();
  },
} satisfies Example;
