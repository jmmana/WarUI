import { inspectRegexPattern } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  defineWarGrid,
  inspectRegexPattern,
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
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Products';
warGrid.rowData = filterRows;
warGrid.columns = filterColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.filters = { maxRegexLength: 40 };
target.append(warGrid, panel);
const status = addOutput('Pattern check', 'ok');
addInput('Regex', { type: 'text', value: '^C' }, (value) => {
  status.textContent =
    inspectRegexPattern(value, { maxLength: 40 })?.message ?? 'ok';
  warGrid.filterApi!.setColumn('product', {
    field: 'product',
    type: 'text',
    op: 'matchesRegex',
    value,
  });
});
`;

export default {
  featureId: 'GRID-A10-F15',
  title: 'Bounded regular-expression filter',
  description:
    "An optional 'matchesRegex' operator lets power users filter with regular expressions. It enforces a pattern length limit, a per-evaluation time budget, and rejection of known catastrophic constructs. The bounds protect the page from ReDoS freezes.",
  expectedBehavior:
    'Valid patterns filter; dangerous or long ones are refused with a reason and match nothing.',
  status: 'experimental',
  controls: [],
  api: [
    { kind: 'Option', name: 'op', description: 'matchesRegex.' },
    {
      kind: 'Option',
      name: 'maxRegexLength',
      description: 'Longer patterns are rejected.',
    },
    {
      kind: 'Method',
      name: 'inspectRegexPattern',
      description: 'Why a pattern is refused.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { filters, demo } = mountFilterDemo(target, { maxRegexLength: 40 });
    const status = demo.output('Pattern check', 'ok');
    demo.input('Regex', { type: 'text', value: '^C' }, (value) => {
      status.textContent =
        inspectRegexPattern(value, { maxLength: 40 })?.message ?? 'ok';
      filters.setColumn('product', {
        field: 'product',
        type: 'text',
        op: 'matchesRegex',
        value,
      });
    });
  },
} satisfies Example;
