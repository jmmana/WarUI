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
const addOutput = (label: string, initial = '', _title?: string) => {
  const result = panel.appendChild(document.createElement('output'));
  result.setAttribute('aria-label', label);
  result.value = initial;
  return result;
};
const types: Record<string, string> = {
  product: 'text',
  category: 'text',
  price: 'number',
};
let apply = (_field: string, _text: string) => {};
const values: Record<string, string> = {};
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
  headerExtras: (columnId) => {
    const type = types[columnId];
    if (!type) return undefined;
    const input = document.createElement('input');
    input.setAttribute('aria-label', \`Filter \${columnId}\`);
    input.value = values[columnId] ?? '';
    input.addEventListener('change', () => apply(columnId, input.value));
    return input;
  },
};
target.append(warGrid, panel);
const summary = addOutput('Active filters', 'none');
apply = (field, text) => {
  values[field] = text;
  warGrid.filterApi!.setColumn(
    field,
    parseQuickSyntax(field, types[field]!, text),
  );
  summary.textContent =
    warGrid
      .filterApi!.getChips()
      .map((chip) => chip.label)
      .join('; ') || 'none';
};
warGrid.refresh();
`;

export default {
  featureId: 'GRID-A10-F06',
  title: 'Floating filters',
  description:
    "Floating filters are compact, read-and-edit summaries of each column's filter, shown directly under the header. A button next to each one opens the full filter popup. They keep the most common edits inline while advanced conditions stay accessible.",
  expectedBehavior:
    'Typing under a header filters that column; the summary shows what is active.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'headerExtras',
      description: 'Places an input under each header.',
    },
    {
      kind: 'Method',
      name: 'getChips',
      description: 'Summaries of active filters.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const types: Record<string, string> = {
      product: 'text',
      category: 'text',
      price: 'number',
    };
    let apply = (_field: string, _text: string) => {};
    const values: Record<string, string> = {};
    const { filters, demo } = mountFilterDemo(
      target,
      {},
      {
        headerExtras: (columnId) => {
          const type = types[columnId];
          if (!type) return undefined;
          const input = document.createElement('input');
          input.setAttribute('aria-label', `Filter ${columnId}`);
          input.value = values[columnId] ?? '';
          input.addEventListener('change', () => apply(columnId, input.value));
          return input;
        },
      },
    );
    const summary = demo.output('Active filters', 'none');
    apply = (field, text) => {
      values[field] = text;
      filters.setColumn(field, parseQuickSyntax(field, types[field]!, text));
      summary.textContent =
        filters
          .getChips()
          .map((chip) => chip.label)
          .join('; ') || 'none';
    };
    demo.refresh();
  },
} satisfies Example;
