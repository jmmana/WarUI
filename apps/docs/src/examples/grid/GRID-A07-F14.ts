import { createFormattedColumns, createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `const grid = createGrid({ rows, columns: [{ id: 'margin', valueGetter: (r) => (r.revenue - r.cost) / r.revenue }] });
const formatted = createFormattedColumns(grid, {
  columns: [{ id: 'margin', formatter: ({ value, locale }) => new Intl.NumberFormat(locale, { style: 'percent' }).format(value) }],
});`;

interface Sale {
  product: string;
  revenue: number;
  cost: number;
}

export default {
  featureId: 'GRID-A07-F14',
  title: 'Value getters and formatters',
  description:
    'A computed margin column with a percent formatter. Sorting uses the raw ratio.',
  expectedBehavior:
    'Turning the formatter off shows raw decimals and leaves the sort order unchanged. The CSV export follows the selected mode.',
  controls: [
    {
      name: 'formatter',
      label: 'Use formatter',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'exportMode',
      label: 'Export mode',
      type: 'select',
      default: 'raw',
      options: [
        { value: 'raw', label: 'Raw' },
        { value: 'formatted', label: 'Formatted' },
      ],
    },
    {
      name: 'tooltip',
      label: 'Show raw value tooltip',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'createFormattedColumns',
      description: 'Adds formatters to columns.',
    },
    {
      kind: 'Option',
      name: 'formatter',
      description: 'Converts a value to display text.',
    },
    {
      kind: 'Option',
      name: 'exportUsesFormatted',
      description: 'Exports formatted text.',
    },
    {
      kind: 'Method',
      name: 'getCellValue',
      description: 'Reads raw or formatted values.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const grid = createGrid<Sale>({
      batching: 'sync',
      rows: [
        { product: 'Alpha', revenue: 100, cost: 75 },
        { product: 'Beta', revenue: 200, cost: 100 },
        { product: 'Gamma', revenue: 50, cost: 40 },
      ],
      getRowId: (r) => r.product,
      columns: [
        { id: 'product', field: 'product' },
        { id: 'margin', valueGetter: (r) => (r.revenue - r.cost) / r.revenue },
      ],
    });
    const formatted = createFormattedColumns(grid, {
      exportUsesFormatted: values.exportMode === 'formatted',
      columns: [
        {
          id: 'margin',
          ...(values.formatter && {
            formatter: ({
              value,
              locale,
            }: {
              value: unknown;
              locale: string;
            }) =>
              new Intl.NumberFormat(locale, {
                style: 'percent',
                minimumFractionDigits: 1,
              }).format(value as number),
          }),
        },
      ],
    });
    grid.setSort([{ columnId: 'margin', direction: 'asc' }]);
    const table = doc.createElement('table');
    table.createCaption().textContent = 'Sales';
    const head = table.createTHead().insertRow();
    for (const label of ['Product', 'Margin']) {
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = label;
      head.append(th);
    }
    const body = table.createTBody();
    for (const row of grid.getVisibleRows()) {
      const tr = body.insertRow();
      tr.insertCell().textContent = row.product;
      const cell = tr.insertCell();
      cell.textContent = formatted.formatCell(row, 'margin').text;
      if (values.tooltip) cell.title = String(grid.getCellValue(row, 'margin'));
    }
    const output = doc.createElement('pre');
    output.setAttribute('aria-label', 'Export output');
    const button = action(doc, 'Export CSV', () => {
      output.textContent = formatted.exportCsv({ download: false }).text;
    });
    target.append(table, button, output);
  },
} satisfies Example;
