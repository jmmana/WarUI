import { createFormattedColumns, createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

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
    const grid = createGrid<Sale>({
      batching: 'sync',
      rows: [
        { product: 'Alpha', revenue: 100, cost: 75 },
        { product: 'Beta', revenue: 200, cost: 100 },
        { product: 'Gamma', revenue: 50, cost: 40 },
        ...Array.from({ length: 497 }, (_, i) => {
          const revenue = 50 + ((i * 37) % 450);
          return {
            product: `Product ${i + 4}`,
            revenue,
            cost: Math.round(revenue * (0.3 + ((i * 7) % 40) / 100)),
          };
        }),
      ],
      getRowId: (r) => r.product,
      defaultColDef: { sortable: true },
      columns: [
        { id: 'product', field: 'product', header: 'Product', width: 180 },
        {
          id: 'margin',
          header: 'Margin',
          width: 140,
          valueGetter: (r) => (r.revenue - r.cost) / r.revenue,
          valueFormatter: (_value, row) =>
            formatted.formatCell(row as Sale, 'margin').text,
        },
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
    const demo = mountGridDemo(target, {
      grid,
      label: 'Sales',
      selection: 'none',
    });
    const output = demo.code('Export output');
    output.setAttribute('aria-label', 'Export output');
    demo.button('Export CSV', () => {
      output.textContent = formatted
        .exportCsv({ download: false })
        .text.split('\n')
        .slice(0, 12)
        .join('\n');
    });
  },
} satisfies Example;
