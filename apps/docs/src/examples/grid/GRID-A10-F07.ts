import { debounceFilter } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  debounceFilter,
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
const addStat = (label: string, initial = '') => {
  const element = toolbar.appendChild(document.createElement('span'));
  const set = (text: string) => (element.textContent = label + ': ' + text);
  set(initial);
  return { element, set };
};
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
target.append(warGrid);
let wait = 500;
const applied = addStat('Applications', '0');
let runs = 0;
const apply = debounceFilter(
  (text: string) => {
    applied.set(String((runs += 1)));
    warGrid.filterApi!.setQuick(text);
  },
  () => wait,
);
const box = addInput('Search', { type: 'search' }, (text) => apply(text));
box.addEventListener(
  'keydown',
  (event) => event.key === 'Enter' && apply.flush(),
);
addSelect(
  'Debounce',
  [
    ['500', '500 ms'],
    ['0', 'none'],
    ['1500', '1500 ms'],
  ],
  (value) => (wait = Number(value)),
);
`;

export default {
  featureId: 'GRID-A10-F07',
  title: 'Filter input debouncing',
  description:
    'A configurable debounce delays filter application while the user is still typing. Enter applies the filter immediately. This keeps typing responsive on large data sets and avoids sending a burst of requests to a server.',
  expectedBehavior:
    'The filter applies after the pause, or immediately with Enter.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'debounceFilter',
      description: 'Delays application while typing',
    },
    { kind: 'Method', name: 'flush', description: '' },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { filters, demo } = mountFilterDemo(target);
    let wait = 500;
    const applied = demo.stat('Applications', '0');
    let runs = 0;
    const apply = debounceFilter(
      (text: string) => {
        applied.set(String((runs += 1)));
        filters.setQuick(text);
      },
      () => wait,
    );
    const box = demo.input('Search', { type: 'search' }, (text) => apply(text));
    box.addEventListener(
      'keydown',
      (event) => event.key === 'Enter' && apply.flush(),
    );
    demo.select(
      'Debounce',
      [
        ['500', '500 ms'],
        ['0', 'none'],
        ['1500', '1500 ms'],
      ],
      (value) => (wait = Number(value)),
    );
  },
} satisfies Example;
