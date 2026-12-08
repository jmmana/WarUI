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
const addToggle = (
  label: string,
  checked: boolean,
  onChange: (checked: boolean) => void,
) => {
  const box = document.createElement('input');
  box.type = 'checkbox';
  box.checked = checked;
  box.addEventListener('input', () => onChange(box.checked));
  addField(label, box);
  return box;
};
const text = { caseSensitive: false, accentSensitive: false };
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Products';
warGrid.rowData = filterRows;
warGrid.columns = filterColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.filters = { text };
target.append(warGrid);
addInput('Product contains', { type: 'search', value: 'cafe' }, (value) =>
  warGrid.filterApi!.setColumn('product', {
    field: 'product',
    type: 'text',
    op: 'contains',
    value,
  }),
);
addToggle('Case sensitive', false, (on) => {
  text.caseSensitive = on;
  warGrid.refresh();
});
addToggle('Accent sensitive', false, (on) => {
  text.accentSensitive = on;
  warGrid.refresh();
});
warGrid.filterApi!.setColumn('product', {
  field: 'product',
  type: 'text',
  op: 'contains',
  value: 'cafe',
});
`;

export default {
  featureId: 'GRID-A10-F12',
  title: 'Locale-aware text comparison, case and diacritics',
  description:
    'Defines how text filters compare strings: case sensitivity, diacritic sensitivity, Unicode normalization and locale collation. Users configure each rule explicitly instead of relying on hidden defaults. Clear semantics prevent subtle misses with international data.',
  expectedBehavior: '"cafe" finds Café unless accent sensitive is on.',
  status: 'experimental',
  controls: [],
  api: [
    { kind: 'Option', name: 'text.caseSensitive', description: 'Match case.' },
    {
      kind: 'Option',
      name: 'text.accentSensitive',
      description: 'Distinguish accents.',
    },
    {
      kind: 'Option',
      name: 'text.locale',
      description: 'Case folding locale.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const text = { caseSensitive: false, accentSensitive: false };
    const { filters, demo, redraw } = mountFilterDemo(target, { text });
    demo.input('Product contains', { type: 'search', value: 'cafe' }, (value) =>
      filters.setColumn('product', {
        field: 'product',
        type: 'text',
        op: 'contains',
        value,
      }),
    );
    demo.toggle('Case sensitive', false, (on) => {
      text.caseSensitive = on;
      redraw();
    });
    demo.toggle('Accent sensitive', false, (on) => {
      text.accentSensitive = on;
      redraw();
    });
    filters.setColumn('product', {
      field: 'product',
      type: 'text',
      op: 'contains',
      value: 'cafe',
    });
  },
} satisfies Example;
