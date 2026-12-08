import { parseQuickSyntax } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  defineWarGrid,
  parseQuickSyntax,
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
const parsed = addCode('Parsed filter');
for (const [field, type, sample] of [
  ['price', 'number', '100..200'],
  ['product', 'text', '^c'],
] as const) {
  const apply = (text: string) => {
    const node = parseQuickSyntax(field, type, text);
    warGrid.filterApi!.setColumn(field, node);
    parsed.textContent = JSON.stringify(node ?? null);
  };
  addInput(\`\${field} filter\`, { type: 'text', placeholder: sample }, apply);
}
`;

export default {
  featureId: 'GRID-A10-F29',
  title: 'Typed quick-filter syntax in the filter row',
  description:
    "Lets power users type compact operators directly into a column's filter input instead of opening an operator menu: `a,b` matches either term (OR), `a&b` requires both (AND), `!a` excludes rows that contain the term and `=a` requires an exact match. The text is parsed into the same filter model as the menu-driven operators (F02, F08), so filter chips, saved views and the query AST see an ordinary condition list. This…",
  expectedBehavior:
    'Compact operators typed in a column input filter that column.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'parseQuickSyntax',
      description: '>10, <=5, 1..9, =x, !x, ^a, a$, blank.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { filters, demo } = mountFilterDemo(target);
    const parsed = demo.code('Parsed filter');
    for (const [field, type, sample] of [
      ['price', 'number', '100..200'],
      ['product', 'text', '^c'],
    ] as const) {
      const apply = (text: string) => {
        const node = parseQuickSyntax(field, type, text);
        filters.setColumn(field, node);
        parsed.textContent = JSON.stringify(node ?? null);
      };
      demo.input(
        `${field} filter`,
        { type: 'text', placeholder: sample },
        apply,
      );
    }
  },
} satisfies Example;
