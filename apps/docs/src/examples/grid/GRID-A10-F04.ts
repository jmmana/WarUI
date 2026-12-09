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
let op = 'after';
const apply = () =>
  warGrid.filterApi!.setColumn('shipped', {
    field: 'shipped',
    type: 'date',
    op,
    value: from.value,
    to: to.value,
  });
addSelect(
  'Operator',
  [
    ['after', 'After'],
    ['before', 'Before'],
    ['equals', 'Equals'],
    ['inRange', 'In range'],
  ],
  (value) => {
    op = value;
    apply();
  },
);
const from = addInput('From', { type: 'date', value: '2024-06-01' }, () =>
  apply(),
);
const to = addInput('To', { type: 'date', value: '2024-08-31' }, () => apply());
addButton('Apply', apply);
`;

export default {
  featureId: 'GRID-A10-F04',
  title: 'Date filter with ranges',
  description:
    'Adds a date filter with the operators equals, before, after and inRange. Values are entered through a locale-aware text input or an accessible date picker. Values are compared at day granularity by default so that time-of-day does not cause surprising misses.',
  expectedBehavior:
    'Choosing an operator and dates keeps only the matching shipping days.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'op',
      description: 'equals, before, after or inRange on type date.',
    },
    {
      kind: 'Method',
      name: 'setColumn',
      description: 'Sets or clears a column filter.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { filters, demo } = mountFilterDemo(target);
    let op = 'after';
    const apply = () =>
      filters.setColumn('shipped', {
        field: 'shipped',
        type: 'date',
        op,
        value: from.value,
        to: to.value,
      });
    demo.select(
      'Operator',
      [
        ['after', 'After'],
        ['before', 'Before'],
        ['equals', 'Equals'],
        ['inRange', 'In range'],
      ],
      (value) => {
        op = value;
        apply();
      },
    );
    const from = demo.input('From', { type: 'date', value: '2024-06-01' }, () =>
      apply(),
    );
    const to = demo.input('To', { type: 'date', value: '2024-08-31' }, () =>
      apply(),
    );
    demo.button('Apply', apply);
  },
} satisfies Example;
