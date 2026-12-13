import { mountGridDemo } from './_demo/index.js';
import {
  interopOverheadPercent,
  interopTable,
  interopOutputsMatch,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, interopOverheadPercent, interopTable, interopOutputsMatch } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = interopTable({ vanilla: 100, react: 108, vue: 105, angular: 112, webComponent: 101 });\n    const pairs: [string, string][] = [\n      ...rows.map((r): [string, string] => [r.target, `${r.ms} ms (${r.overheadPercent.toFixed(0)}%)`]),\n      ['Same output', String(interopOutputsMatch({ vanilla: 'x', react: 'x' }))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Framework interop overhead\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A28-F14',
  title: 'Framework interop overhead',
  description:
    'Each adapter is timed against the vanilla baseline from the same session and its output is compared.',
  expectedBehavior:
    'Overhead is a percentage over vanilla and a mismatch in rendered text is flagged.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'interopOverheadPercent',
      description:
        'Overhead percent versus the vanilla baseline from the same session.',
    },
    {
      kind: 'Function',
      name: 'interopTable',
      description:
        'Results per target with overhead against vanilla; targets without a baseline are skipped.',
    },
    {
      kind: 'Function',
      name: 'interopOutputsMatch',
      description:
        'Whether all adapters rendered identical DOM text for the custom renderer workload.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = interopTable({
      vanilla: 100,
      react: 108,
      vue: 105,
      angular: 112,
      webComponent: 101,
    });
    const pairs: [string, string][] = [
      ...rows.map((r): [string, string] => [
        r.target,
        `${r.ms} ms (${r.overheadPercent.toFixed(0)}%)`,
      ]),
      [
        'Same output',
        String(interopOutputsMatch({ vanilla: 'x', react: 'x' })),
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
      label: 'Framework interop overhead',
    });
    void demo;
  },
} satisfies Example;
