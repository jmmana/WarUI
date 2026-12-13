import { mountGridDemo } from './_demo/index.js';
import { adjustFormulaReferences } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, adjustFormulaReferences } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n\n    const pairs: [string, string][] = [\n      ['=A2+B5, insert 2 rows at 3', adjustFormulaReferences('=A2+B5', { axis: 'row', at: 3, count: 2, kind: 'insert' })],\n      ['=A5, remove row 3', adjustFormulaReferences('=A5', { axis: 'row', at: 3, count: 1, kind: 'remove' })],\n      ['=A3, remove row 3', adjustFormulaReferences('=A3', { axis: 'row', at: 3, count: 1, kind: 'remove' })],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Reference adjustment on structural changes\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F16',
  title: 'Reference adjustment on structural changes',
  description:
    'Inserting or removing rows and columns moves formula references and marks deleted targets.',
  expectedBehavior:
    'Inserting two rows moves later references and removing a referenced row gives #REF!.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'adjustFormulaReferences',
      description:
        'Adjusts A1 references in a formula after rows or columns are inserted or removed; removed targets become #REF!.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pairs: [string, string][] = [
      [
        '=A2+B5, insert 2 rows at 3',
        adjustFormulaReferences('=A2+B5', {
          axis: 'row',
          at: 3,
          count: 2,
          kind: 'insert',
        }),
      ],
      [
        '=A5, remove row 3',
        adjustFormulaReferences('=A5', {
          axis: 'row',
          at: 3,
          count: 1,
          kind: 'remove',
        }),
      ],
      [
        '=A3, remove row 3',
        adjustFormulaReferences('=A3', {
          axis: 'row',
          at: 3,
          count: 1,
          kind: 'remove',
        }),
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
      label: 'Reference adjustment on structural changes',
    });
    void demo;
  },
} satisfies Example;
