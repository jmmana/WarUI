import { mountGridDemo } from './_demo/index.js';
import { reconcileState } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, reconcileState } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const oldDefs = [{ id: 'cust', type: 'string' }, { id: 'age', type: 'number' }];\n    const saved = { widths: { cust: 120, age: 60 }, order: ['cust', 'age'], sort: [{ columnId: 'age', direction: 'asc' as const }], filters: { cust: 'a' } };\n    const v2 = reconcileState(saved, oldDefs, [{ id: 'customer', type: 'string' }, { id: 'age', type: 'number' }, { id: 'priority' }], { cust: 'customer' });\n    const v3 = reconcileState(saved, oldDefs, [{ id: 'cust', type: 'string' }]);\n    const pairs: [string, string][] = [\n      ['Rename + add', v2.report.notice],\n      ['Width kept after rename', String(v2.state.widths.customer)],\n      ['Removed columns', v3.report.removed.join(', ')],\n      ['Sort after removal', String(v3.state.sort.length)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Runtime schema evolution\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A26-F19',
  title: 'Runtime schema evolution',
  description:
    'Column definitions can change at runtime. Width, order, sort and filters are reconciled through aliases and nothing is lost.',
  expectedBehavior:
    'Renamed columns keep their state, removed columns are reported and dropped, and retyped columns clear incompatible filters.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'reconcileState',
      description:
        'Maps saved state onto new column definitions and reports added, removed, renamed and retyped columns.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const oldDefs = [
      { id: 'cust', type: 'string' },
      { id: 'age', type: 'number' },
    ];
    const saved = {
      widths: { cust: 120, age: 60 },
      order: ['cust', 'age'],
      sort: [{ columnId: 'age', direction: 'asc' as const }],
      filters: { cust: 'a' },
    };
    const v2 = reconcileState(
      saved,
      oldDefs,
      [
        { id: 'customer', type: 'string' },
        { id: 'age', type: 'number' },
        { id: 'priority' },
      ],
      { cust: 'customer' },
    );
    const v3 = reconcileState(saved, oldDefs, [{ id: 'cust', type: 'string' }]);
    const pairs: [string, string][] = [
      ['Rename + add', v2.report.notice],
      ['Width kept after rename', String(v2.state.widths.customer)],
      ['Removed columns', v3.report.removed.join(', ')],
      ['Sort after removal', String(v3.state.sort.length)],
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
      label: 'Runtime schema evolution',
    });
    void demo;
  },
} satisfies Example;
