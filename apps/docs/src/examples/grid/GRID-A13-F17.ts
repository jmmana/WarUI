import { mountGridDemo } from './_demo/index.js';
import {
  translateFormula,
  fillFormulaDown,
  pasteFormula,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, translateFormula, fillFormulaDown, pasteFormula } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n\n    const pairs: [string, string][] = [\n      ['Fill =A1*$B$1 down 3', fillFormulaDown('=A1*$B$1', 3).join('  ')],\n      ['Paste formulas', JSON.stringify(pasteFormula('=A1+B1', 7, 'formulas', 1, 1))],\n      ['Paste values', JSON.stringify(pasteFormula('=A1+B1', 7, 'values', 1, 1))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Formula-aware copy, paste and fill\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F17',
  title: 'Formula-aware copy, paste and fill',
  description:
    'Copying a formula shifts relative references, keeps absolute ones and can paste formulas, values or both.',
  expectedBehavior:
    'Fill down changes row numbers and the paste mode decides what lands in the cell.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'translateFormula',
      description:
        'Shifts relative references by a row and column offset; absolute ones stay.',
    },
    {
      kind: 'Function',
      name: 'fillFormulaDown',
      description:
        'Fills a formula down a range, translating references per row.',
    },
    {
      kind: 'Function',
      name: 'pasteFormula',
      description:
        'Pastes by mode: formulas translated, values only, or both representations.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pairs: [string, string][] = [
      ['Fill =A1*$B$1 down 3', fillFormulaDown('=A1*$B$1', 3).join('  ')],
      [
        'Paste formulas',
        JSON.stringify(pasteFormula('=A1+B1', 7, 'formulas', 1, 1)),
      ],
      [
        'Paste values',
        JSON.stringify(pasteFormula('=A1+B1', 7, 'values', 1, 1)),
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
      label: 'Formula-aware copy, paste and fill',
    });
    void demo;
  },
} satisfies Example;
