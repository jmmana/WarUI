import { mountGridDemo } from './_demo/index.js';
import { computeGridTextSpill } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, computeGridTextSpill } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const row = ['Quarterly revenue summary note', '', '', 'EUR'];\n    const a = computeGridTextSpill(row, 0, 10);\n    const b = computeGridTextSpill(['Quarterly revenue summary note', '', 'EUR'], 0, 10);\n    const pairs: [string, string][] = [\n      ['Two empty cells', `spill ${a.spill}, clipped ${String(a.clipped)}`],\n      ['Blocked by content', `spill ${b.spill}, clipped ${String(b.clipped)}`],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Text spill across empty cells\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F65',
  title: 'Text spill across empty cells',
  description: 'Long text spills into empty neighbours until it meets content.',
  expectedBehavior: 'Spill stops at the first non-empty cell.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'computeGridTextSpill',
      description:
        'Computes how far text spills across empty neighbouring cells to the right (or left in RTL).',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const row = ['Quarterly revenue summary note', '', '', 'EUR'];
    const a = computeGridTextSpill(row, 0, 10);
    const b = computeGridTextSpill(
      ['Quarterly revenue summary note', '', 'EUR'],
      0,
      10,
    );
    const pairs: [string, string][] = [
      ['Two empty cells', `spill ${a.spill}, clipped ${String(a.clipped)}`],
      ['Blocked by content', `spill ${b.spill}, clipped ${String(b.clipped)}`],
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
      label: 'Text spill across empty cells',
    });
    void demo;
  },
} satisfies Example;
