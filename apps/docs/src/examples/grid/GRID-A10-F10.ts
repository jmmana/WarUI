import { createSetFilterModel } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo, filterRows } from './_demo/filter-demo.js';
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
const addBox = (title: string) => {
  const section = panel.appendChild(document.createElement('section'));
  section.setAttribute('aria-label', title);
  section.appendChild(document.createElement('h3')).textContent = title;
  return section;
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
const values = createSetFilterModel(filterRows.map((row) => row.product ?? ''));
const list = addBox('Values');
const draw = () => {
  list.replaceChildren(
    ...values.getVisible().map((value) => {
      const label = document.createElement('label');
      const check = document.createElement('input');
      check.type = 'checkbox';
      check.checked = values.isChecked(value);
      check.addEventListener('change', () => {
        values.setChecked(value, check.checked);
        apply();
      });
      label.append(check, value || '(empty)');
      return label;
    }),
  );
};
const apply = () =>
  warGrid.filterApi!.setColumn('product', {
    field: 'product',
    type: 'set',
    op: 'in',
    value: values.getSelected(),
  });
addInput('Search values', { type: 'search' }, (text) => {
  values.search(text);
  draw();
});
for (const [label, on] of [
  ['Check results', true],
  ['Uncheck results', false],
] as const)
  addButton(label, () => {
    values.selectAllResults(on);
    draw();
    apply();
  });
draw();
`;

export default {
  featureId: 'GRID-A10-F10',
  title: 'Search within the set filter list',
  description:
    "A search box inside the set filter narrows the checkbox list. 'Select all search results' acts only on the visible matches. This makes set filters practical for columns with hundreds of values.",
  expectedBehavior:
    'Search narrows the checklist; checking or unchecking affects only those results.',
  status: 'experimental',
  controls: [],
  api: [
    { kind: 'Method', name: 'search', description: 'Narrows the value list.' },
    {
      kind: 'Method',
      name: 'selectAllResults',
      description: 'Acts only on the visible values.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { filters, demo } = mountFilterDemo(target);
    const values = createSetFilterModel(
      filterRows.map((row) => row.product ?? ''),
    );
    const list = demo.box('Values');
    const draw = () => {
      list.replaceChildren(
        ...values.getVisible().map((value) => {
          const label = document.createElement('label');
          const check = document.createElement('input');
          check.type = 'checkbox';
          check.checked = values.isChecked(value);
          check.addEventListener('change', () => {
            values.setChecked(value, check.checked);
            apply();
          });
          label.append(check, value || '(empty)');
          return label;
        }),
      );
    };
    const apply = () =>
      filters.setColumn('product', {
        field: 'product',
        type: 'set',
        op: 'in',
        value: values.getSelected(),
      });
    demo.input('Search values', { type: 'search' }, (text) => {
      values.search(text);
      draw();
    });
    for (const [label, on] of [
      ['Check results', true],
      ['Uncheck results', false],
    ] as const)
      demo.button(label, () => {
        values.selectAllResults(on);
        draw();
        apply();
      });
    draw();
  },
} satisfies Example;
