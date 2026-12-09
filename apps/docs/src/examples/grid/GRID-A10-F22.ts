import { createFilterPresets } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createFilterPresets,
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
const presets = createFilterPresets([
  {
    name: 'Expensive',
    state: JSON.stringify({
      columns: {
        price: {
          field: 'price',
          type: 'number',
          op: 'greaterThan',
          value: 400,
        },
      },
      quick: '',
    }),
  },
]);
const status = addOutput('Preset status', 'No preset');
const apply = (name: string) => {
  const preset = presets.get(name);
  if (preset && warGrid.filterApi!.restore(preset.state))
    status.textContent = \`Applied \${name}\`;
};
addButton('Expensive', () => apply('Expensive'));
addInput('Search', { type: 'search' }, (text) =>
  warGrid.filterApi!.setQuick(text),
);
addButton(
  'Save as Mine',
  () =>
    (status.textContent = presets.save('Mine', warGrid.filterApi!.serialize())
      ? 'Saved Mine'
      : 'Not saved'),
);
addButton('Apply Mine', () => apply('Mine'));
addButton(
  'Remove Expensive',
  () =>
    (status.textContent = presets.remove('Expensive')
      ? 'Removed'
      : 'Built-in presets stay'),
);
`;

export default {
  featureId: 'GRID-A10-F22',
  title: 'Filter presets',
  description:
    "Named, saved combinations of filters can be applied with one click. Presets can be developer-defined (read-only) or user-saved through a pluggable storage adapter. They capture recurring views such as 'Overdue this week'.",
  expectedBehavior:
    'One click applies a preset; saved presets can be removed, built-in ones cannot.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createFilterPresets',
      description: 'Named states',
    },
    { kind: 'Option', name: 'built-in ones are read only.', description: '' },
    { kind: 'Method', name: 'serialize', description: 'State as JSON.' },
    { kind: 'Method', name: 'restore', description: 'Validates and applies.' },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { filters, demo } = mountFilterDemo(target);
    const presets = createFilterPresets([
      {
        name: 'Expensive',
        state: JSON.stringify({
          columns: {
            price: {
              field: 'price',
              type: 'number',
              op: 'greaterThan',
              value: 400,
            },
          },
          quick: '',
        }),
      },
    ]);
    const status = demo.output('Preset status', 'No preset');
    const apply = (name: string) => {
      const preset = presets.get(name);
      if (preset && filters.restore(preset.state))
        status.textContent = `Applied ${name}`;
    };
    demo.button('Expensive', () => apply('Expensive'));
    demo.input('Search', { type: 'search' }, (text) => filters.setQuick(text));
    demo.button(
      'Save as Mine',
      () =>
        (status.textContent = presets.save('Mine', filters.serialize())
          ? 'Saved Mine'
          : 'Not saved'),
    );
    demo.button('Apply Mine', () => apply('Mine'));
    demo.button(
      'Remove Expensive',
      () =>
        (status.textContent = presets.remove('Expensive')
          ? 'Removed'
          : 'Built-in presets stay'),
    );
  },
} satisfies Example;
