import { mountGridDemo } from './_demo/index.js';
import { computeGridFooterHeight } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, computeGridFooterHeight } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const short = computeGridFooterHeight('Total: 42', 400);\n    const long = computeGridFooterHeight('Totals by region and quarter, excluding cancelled orders and returns processed after close of books.', 240);\n    const pairs: [string, string][] = [\n      ['Short footer', `${short.lines} line, ${short.height}px`],\n      ['Long footer', `${long.lines} lines, ${long.height}px, truncated ${String(long.truncated)}`],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Automatic wrapping footer height\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F38',
  title: 'Automatic wrapping footer height',
  description:
    'Footer text wraps and the height follows the line count up to a cap.',
  expectedBehavior: 'A long footer grows then truncates at the line limit.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'computeGridFooterHeight',
      description:
        'Computes footer height from the text, width and line limits so wrapped footers never clip.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const short = computeGridFooterHeight('Total: 42', 400);
    const long = computeGridFooterHeight(
      'Totals by region and quarter, excluding cancelled orders and returns processed after close of books.',
      240,
    );
    const pairs: [string, string][] = [
      ['Short footer', `${short.lines} line, ${short.height}px`],
      [
        'Long footer',
        `${long.lines} lines, ${long.height}px, truncated ${String(long.truncated)}`,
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
      label: 'Automatic wrapping footer height',
    });
    void demo;
  },
} satisfies Example;
