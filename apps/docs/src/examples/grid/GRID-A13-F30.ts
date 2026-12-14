import { mountGridDemo } from './_demo/index.js';
import { suggestFunctions, signatureAtCaret } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, suggestFunctions, signatureAtCaret } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const fns = ['SUM', 'SUMIF', 'ASUM', 'AVERAGE'].map((name) => ({ name, description: '', params: [] as string[] }));\n    const f = '=IF(A1,SUM(1,2),3)';\n    const pairs: [string, string][] = [\n      ['Typed \"su\"', suggestFunctions(fns, 'su', { SUMIF: 5 }).map((x) => x.name).join(', ')],\n      ['Caret after 2', JSON.stringify(signatureAtCaret(f, f.indexOf('2') + 1))],\n      ['Caret at end', JSON.stringify(signatureAtCaret(f, f.length - 1))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Formula autocomplete and signature help\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F30',
  title: 'Formula autocomplete and signature help',
  description:
    'Suggestions rank prefix matches then usage, and the signature hint tracks the argument at the caret in nested calls.',
  expectedBehavior:
    'Typing su ranks SUMIF first by usage and the caret inside SUM points at the second argument.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'suggestFunctions',
      description:
        'Ranks suggestions by prefix match, then by usage frequency.',
    },
    {
      kind: 'Function',
      name: 'signatureAtCaret',
      description:
        'Index of the argument at the caret, including nested calls, and the innermost function name.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const fns = ['SUM', 'SUMIF', 'ASUM', 'AVERAGE'].map((name) => ({
      name,
      description: '',
      params: [] as string[],
    }));
    const f = '=IF(A1,SUM(1,2),3)';
    const pairs: [string, string][] = [
      [
        'Typed "su"',
        suggestFunctions(fns, 'su', { SUMIF: 5 })
          .map((x) => x.name)
          .join(', '),
      ],
      [
        'Caret after 2',
        JSON.stringify(signatureAtCaret(f, f.indexOf('2') + 1)),
      ],
      ['Caret at end', JSON.stringify(signatureAtCaret(f, f.length - 1))],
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
      label: 'Formula autocomplete and signature help',
    });
    void demo;
  },
} satisfies Example;
