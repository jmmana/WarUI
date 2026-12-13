import { mountGridDemo } from './_demo/index.js';
import { resolveGridHeaderOrientation } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, resolveGridHeaderOrientation } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const a = resolveGridHeaderOrientation('Total');\n    const b = resolveGridHeaderOrientation('Quantity ordered', 90);\n    const pairs: [string, string][] = [\n      ['Horizontal', `${a.writingMode}, ${a.minHeight}px`],\n      ['Rotated 90', `${b.writingMode}, ${b.minHeight}px`],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Vertical column labels\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F33',
  title: 'Vertical column labels',
  description: 'Rotated headers compute their writing mode and minimum height.',
  expectedBehavior: 'Longer labels need taller headers when rotated.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'resolveGridHeaderOrientation',
      description:
        'Computes header presentation for rotated labels, including the minimum height.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const a = resolveGridHeaderOrientation('Total');
    const b = resolveGridHeaderOrientation('Quantity ordered', 90);
    const pairs: [string, string][] = [
      ['Horizontal', `${a.writingMode}, ${a.minHeight}px`],
      ['Rotated 90', `${b.writingMode}, ${b.minHeight}px`],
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
      label: 'Vertical column labels',
    });
    void demo;
  },
} satisfies Example;
