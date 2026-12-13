import { mountGridDemo } from './_demo/index.js';
import { applyGridOverflow } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, applyGridOverflow } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const t = 'A very long customer comment about delivery';\n    const pairs: [string, string][] = [\n      ['clip (12)', applyGridOverflow(t, 'clip', 12).text],\n      ['ellipsis (12)', applyGridOverflow(t, 'ellipsis', 12).text],\n      ['wrap (12)', applyGridOverflow(t, 'wrap', 12).text],\n      ['Hint on ellipsis', String(applyGridOverflow(t, 'ellipsis', 12).hint === t)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Overflow modes and hints\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F36',
  title: 'Overflow modes and hints',
  description:
    'Clip, ellipsis and wrap decide how long text shows and when a hint appears.',
  expectedBehavior: 'Ellipsis truncates with a hint and wrap shows everything.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'applyGridOverflow',
      description:
        'Applies an overflow mode to a text, reporting truncation so a hint can be shown.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const t = 'A very long customer comment about delivery';
    const pairs: [string, string][] = [
      ['clip (12)', applyGridOverflow(t, 'clip', 12).text],
      ['ellipsis (12)', applyGridOverflow(t, 'ellipsis', 12).text],
      ['wrap (12)', applyGridOverflow(t, 'wrap', 12).text],
      [
        'Hint on ellipsis',
        String(applyGridOverflow(t, 'ellipsis', 12).hint === t),
      ],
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
      label: 'Overflow modes and hints',
    });
    void demo;
  },
} satisfies Example;
