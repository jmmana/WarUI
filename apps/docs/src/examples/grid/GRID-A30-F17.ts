import { mountGridDemo } from './_demo/index.js';
import { compareGridAdapterParity } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet = "import { defineWarGrid, compareGridAdapterParity } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const r = compareGridAdapterParity({ adapter: 'core', outputs: { sort: [1, 2], filter: 3 } }, [{ adapter: 'react', outputs: { sort: [1, 2], filter: 3 } }, { adapter: 'vue', outputs: { sort: [2, 1], filter: 3 } }]);\n    const pairs: [string, string][] = [\n      ['Parity ok', String(r.ok)],\n      ['Differences', r.diffs.map((d) => `${d.adapter}:${d.scenario}`).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Adapter parity report\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F17',
  title: 'Adapter parity report',
  description:
    'Each adapter\'s scenario outputs are compared with the core reference.',
  expectedBehavior:
    'A divergent adapter is reported with its scenario.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'compareGridAdapterParity',
      description:
        'Compares the outputs of each adapter against the reference adapter and reports differences.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const r = compareGridAdapterParity({ adapter: 'core', outputs: { sort: [1, 2], filter: 3 } }, [{ adapter: 'react', outputs: { sort: [1, 2], filter: 3 } }, { adapter: 'vue', outputs: { sort: [2, 1], filter: 3 } }]);
    const pairs: [string, string][] = [
      ['Parity ok', String(r.ok)],
      ['Differences', r.diffs.map((d) => `${d.adapter}:${d.scenario}`).join(', ')],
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
      label: 'Adapter parity report',
    });
    void demo;
  },
} satisfies Example;
