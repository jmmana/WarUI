import { mountGridDemo } from './_demo/index.js';
import {
  highlightFormulaReferences,
  insertPointReference,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, highlightFormulaReferences, insertPointReference } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const h = highlightFormulaReferences('=SUM(A1:A3)+B2*A1');\n    const p = insertPointReference('=B2+', 4, 'C5');\n    const pairs: [string, string][] = [\n      ['References', h.map((x) => `${x.ref}#${x.colorIndex}`).join(', ')],\n      ['Point mode after \"+\"', p.text],\n      ['Point mode after a reference', insertPointReference('=B2', 3, 'C5').text],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Formula editing with reference highlighting\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F04',
  title: 'Formula editing with reference highlighting',
  description:
    'Cell references in a formula get a colour slot each and point mode inserts a clicked cell reference.',
  expectedBehavior:
    'Repeated references share a colour and point mode only inserts after an operator.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'highlightFormulaReferences',
      description:
        'Finds A1-style references in formula text and assigns a colour slot per distinct reference.',
    },
    {
      kind: 'Function',
      name: 'insertPointReference',
      description:
        'Point mode: clicking a cell while editing inserts its reference at the caret.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const h = highlightFormulaReferences('=SUM(A1:A3)+B2*A1');
    const p = insertPointReference('=B2+', 4, 'C5');
    const pairs: [string, string][] = [
      ['References', h.map((x) => `${x.ref}#${x.colorIndex}`).join(', ')],
      ['Point mode after "+"', p.text],
      [
        'Point mode after a reference',
        insertPointReference('=B2', 3, 'C5').text,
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
      label: 'Formula editing with reference highlighting',
    });
    void demo;
  },
} satisfies Example;
