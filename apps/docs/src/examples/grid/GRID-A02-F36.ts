import { mountGridDemo } from './_demo/index.js';
import { GridDashAdapter } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridDashAdapter } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const d = new GridDashAdapter([{ id: 'a', amt: 10 }, { id: 'b', amt: 5 }]);\n    const e1 = d.edit('a', 'amt', 20);\n    d.edit('b', 'amt', 7);\n    const stale = d.applyResponse(1, [{ id: 'a', amt: 0 }]);\n    const pairs: [string, string][] = [\n      ['First delta', JSON.stringify(e1)],\n      ['Revision', String(d.revision)],\n      ['Total amt', String(d.total('amt'))],\n      ['Stale response accepted', String(stale)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Python Dash adapter\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F36',
  title: 'Python Dash adapter',
  description:
    'Edits become revisioned deltas; stale server responses are ignored.',
  expectedBehavior: 'Total follows edits; the revision-1 response is rejected.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridDashAdapter',
      description:
        'Dash adapter model: edits produce one delta with the revision; older responses never overwrite newer data.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const d = new GridDashAdapter([
      { id: 'a', amt: 10 },
      { id: 'b', amt: 5 },
    ]);
    const e1 = d.edit('a', 'amt', 20);
    d.edit('b', 'amt', 7);
    const stale = d.applyResponse(1, [{ id: 'a', amt: 0 }]);
    const pairs: [string, string][] = [
      ['First delta', JSON.stringify(e1)],
      ['Revision', String(d.revision)],
      ['Total amt', String(d.total('amt'))],
      ['Stale response accepted', String(stale)],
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
      label: 'Python Dash adapter',
    });
    void demo;
  },
} satisfies Example;
