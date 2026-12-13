import { mountGridDemo } from './_demo/index.js';
import {
  isInjectionRisk,
  sanitizeCell,
  pasteAsText,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, isInjectionRisk, sanitizeCell, pasteAsText } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n\n    const pairs: [string, string][] = [\n      ['Text \"=HYPERLINK(...)\"', sanitizeCell('=HYPERLINK(\"x\")')],\n      ['Real formula cell', sanitizeCell('=A1+B1', { isFormulaCell: true })],\n      ['Paste from web', String(pasteAsText('=A1', 'web', ['sheet']).asFormula)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Formula injection protection on export and paste\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F23',
  title: 'Formula injection protection on export and paste',
  description:
    'Text cells starting with formula characters are neutralized on export and external pastes stay text unless trusted.',
  expectedBehavior:
    'A risky text cell gains a leading apostrophe while a real formula cell is unchanged.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'isInjectionRisk',
      description:
        'Whether a text value could be run as a formula by a spreadsheet app.',
    },
    {
      kind: 'Function',
      name: 'sanitizeCell',
      description:
        'Neutralizes risky text cells by prefixing an apostrophe; real formula cells are only touched in values mode.',
    },
    {
      kind: 'Function',
      name: 'pasteAsText',
      description:
        'Paste from an external source arrives as text unless the source is trusted.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pairs: [string, string][] = [
      ['Text "=HYPERLINK(...)"', sanitizeCell('=HYPERLINK("x")')],
      ['Real formula cell', sanitizeCell('=A1+B1', { isFormulaCell: true })],
      [
        'Paste from web',
        String(pasteAsText('=A1', 'web', ['sheet']).asFormula),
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
      label: 'Formula injection protection on export and paste',
    });
    void demo;
  },
} satisfies Example;
