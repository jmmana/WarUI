import { mountGridDemo } from './_demo/index.js';
import { joinGridTables } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, joinGridTables } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const orders = [{ id: 1, cust: 'a' }, { id: 2, cust: 'z' }];\n    const custs = [{ cust: 'a', name: 'Ada' }, { cust: 'b', name: 'Bob' }];\n    const on = { left: 'cust' as const, right: 'cust' as const };\n    const pairs: [string, string][] = [\n      ['Inner', String(joinGridTables(orders, custs, on).length)],\n      ['Left', String(joinGridTables(orders, custs, on, 'left').length)],\n      ['Outer', String(joinGridTables(orders, custs, on, 'outer').length)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Reactive joins between tables\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-X-F03',
  title: 'Reactive joins between tables',
  description: 'Two tables join on a key as inner, left or outer joins.',
  expectedBehavior: 'Outer keeps unmatched rows from both sides.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'joinGridTables',
      description:
        'Joins two tables on a key (inner, left or outer) and projects the selected columns.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const orders = [
      { id: 1, cust: 'a' },
      { id: 2, cust: 'z' },
    ];
    const custs = [
      { cust: 'a', name: 'Ada' },
      { cust: 'b', name: 'Bob' },
    ];
    const on = { left: 'cust' as const, right: 'cust' as const };
    const pairs: [string, string][] = [
      ['Inner', String(joinGridTables(orders, custs, on).length)],
      ['Left', String(joinGridTables(orders, custs, on, 'left').length)],
      ['Outer', String(joinGridTables(orders, custs, on, 'outer').length)],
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
      label: 'Reactive joins between tables',
    });
    void demo;
  },
} satisfies Example;
