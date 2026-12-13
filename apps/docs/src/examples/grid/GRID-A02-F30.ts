import { mountGridDemo } from './_demo/index.js';
import { GridRazorBuilder } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridRazorBuilder } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    interface Order { id: number; customer: { name: string } }\n    const b = new GridRazorBuilder<Order>('orders')\n      .column((o) => o.id, 'Id', 80)\n      .column((o) => o.customer.name, 'Customer')\n      .dataSource('/api/orders');\n    const pairs: [string, string][] = [\n      ['Column fields', b.options().columns.map((c) => c.field).join(', ')],\n      ['Data source', b.options().dataSource],\n      ['Markup', b.render().slice(0, 40)],\n    ];\nconst grid = document.createElement('war-grid');\ngrid.label = \"Typed Razor builder\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F30',
  title: 'Typed Razor builder',
  description:
    'A server-side builder configures the grid from C# style lambdas.',
  expectedBehavior:
    'Lambda selectors resolve to field paths and the builder emits grid markup.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridRazorBuilder',
      description:
        'Fluent typed builder that emits grid options and Razor-ready markup.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    interface Order {
      id: number;
      customer: { name: string };
    }
    const b = new GridRazorBuilder<Order>('orders')
      .column((o) => o.id, 'Id', 80)
      .column((o) => o.customer.name, 'Customer')
      .dataSource('/api/orders');
    const pairs: [string, string][] = [
      [
        'Column fields',
        b
          .options()
          .columns.map((c) => c.field)
          .join(', '),
      ],
      ['Data source', b.options().dataSource],
      ['Markup', b.render().slice(0, 40)],
    ];
    const tableRows: Row[] = pairs.map(([input, result], i) => ({
      id: String(i + 1),
      input,
      result,
    }));
    const demo = mountGridDemo<Row>(target, {
      data: tableRows,
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Typed Razor builder',
    });
    void demo;
  },
} satisfies Example;
