import type { Example } from '../../lib/examples.js';
import { createRowGrouping } from '@warlockcode/warui-core';
import { mountGridDemo } from './_demo/index.js';
import { createSales, salesColumns } from './_demo/grouping-demo.js';

const source =
  "import { createRowGrouping } from '@warlockcode/warui-core';\nimport { mountGridDemo } from './_demo/index.js';\nimport { createSales, salesColumns } from './_demo/grouping-demo.js';\n\n    const rows = createSales();\n    const total = createRowGrouping({ rows, getRowId: (r) => String(r.id), columns: salesColumns });\n    const average = createRowGrouping({\n      rows,\n      getRowId: (r) => String(r.id),\n      columns: salesColumns.map((c) => (c.aggregate ? { ...c, aggregate: 'avg' } : c)),\n    });\n    mountGridDemo(target, {\n      label: 'Sales',\n      data: rows,\n      columns: salesColumns.map((c) => ({ id: c.id, field: c.id as 'region', header: c.header ?? c.id, width: 190 })),\n      pinnedBottomRows: () => [{ id: -1 } as never, { id: -2 } as never],\n      pinnedText(row, columnId) {\n        const isTotal = row.id === -1;\n        if (columnId === 'region') return isTotal ? 'Total' : 'Average';\n        const kit = isTotal ? total : average;\n        const value = kit.getGrandTotal()[columnId];\n        return value === undefined ? '' : kit.formatAggregate(columnId, value, { level: 0, path: [], count: rows.length });\n      },\n    });";

export default {
  featureId: 'GRID-A16-F13',
  title: 'Pinned total rows',
  description:
    'Grand totals or custom summary rows can be pinned to the top or bottom of the viewport, so they stay visible while the body scrolls. Several pinned rows, such as Total and Average, can be stacked.',
  expectedBehavior:
    'A Total row and an Average row stay pinned at the bottom while the body scrolls in both directions.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'options.pinnedRows.top',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'options.pinnedRows.bottom',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'pinnedRow.type (grandTotal | custom)',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'pinnedRow.aggregates',
      description: 'Specified surface; shown here with the headless kit.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const rows = createSales();
    const total = createRowGrouping({
      rows,
      getRowId: (r) => String(r.id),
      columns: salesColumns,
    });
    const average = createRowGrouping({
      rows,
      getRowId: (r) => String(r.id),
      columns: salesColumns.map((c) =>
        c.aggregate ? { ...c, aggregate: 'avg' } : c,
      ),
    });
    mountGridDemo(target, {
      label: 'Sales',
      data: rows,
      columns: salesColumns.map((c) => ({
        id: c.id,
        field: c.id as 'region',
        header: c.header ?? c.id,
        width: 190,
      })),
      pinnedBottomRows: () => [{ id: -1 } as never, { id: -2 } as never],
      pinnedText(row, columnId) {
        const isTotal = row.id === -1;
        if (columnId === 'region') return isTotal ? 'Total' : 'Average';
        const kit = isTotal ? total : average;
        const value = kit.getGrandTotal()[columnId];
        return value === undefined
          ? ''
          : kit.formatAggregate(columnId, value, {
              level: 0,
              path: [],
              count: rows.length,
            });
      },
    });
  },
} satisfies Example;
