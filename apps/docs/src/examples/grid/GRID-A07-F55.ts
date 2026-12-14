import { mountGridDemo } from './_demo/index.js';
import { applyGridValueMask } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, applyGridValueMask } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n\n    const pairs: [string, string][] = [\n      ['5551234567', applyGridValueMask('5551234567', '(999) 999-9999').text],\n      ['Complete', String(applyGridValueMask('5551234567', '(999) 999-9999').complete)],\n      ['Partial \"55\"', String(applyGridValueMask('55', '999-99').complete)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Pattern-based value formatter\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F55',
  title: 'Pattern-based value formatter',
  description: 'A mask formats raw values and reports whether it is complete.',
  expectedBehavior: 'Digits fill the pattern and short input is incomplete.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'applyGridValueMask',
      description:
        'Applies a pattern mask: 9 = digit, A = letter,  = any; other characters are literals.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pairs: [string, string][] = [
      ['5551234567', applyGridValueMask('5551234567', '(999) 999-9999').text],
      [
        'Complete',
        String(applyGridValueMask('5551234567', '(999) 999-9999').complete),
      ],
      ['Partial "55"', String(applyGridValueMask('55', '999-99').complete)],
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
      label: 'Pattern-based value formatter',
    });
    void demo;
  },
} satisfies Example;
