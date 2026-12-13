import { mountGridDemo } from './_demo/index.js';
import { createGridFilterLogic } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridFilterLogic } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = [{ a: 1, b: 1 }, { a: 1, b: 2 }, { a: 2, b: 2 }];\n    const tests = [(r: { a: number }) => r.a === 1, (r: { b: number }) => r.b === 2];\n    const f = createGridFilterLogic('and');\n    const andCount = f.apply(rows, tests).length;\n    f.setFilterLogic('or');\n    const pairs: [string, string][] = [\n      ['AND matches', String(andCount)],\n      ['OR matches', String(f.apply(rows, tests).length)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Grid-wide AND or OR mode\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F51',
  title: 'Grid-wide AND or OR mode',
  description: 'Column filters combine with AND or OR for the whole grid.',
  expectedBehavior: 'OR returns rows matching either column filter.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridFilterLogic',
      description:
        'Grid-wide column filter logic: AND (default) or OR across columns.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { a: 1, b: 1 },
      { a: 1, b: 2 },
      { a: 2, b: 2 },
    ];
    const tests = [
      (r: { a: number }) => r.a === 1,
      (r: { b: number }) => r.b === 2,
    ];
    const f = createGridFilterLogic('and');
    const andCount = f.apply(rows, tests).length;
    f.setFilterLogic('or');
    const pairs: [string, string][] = [
      ['AND matches', String(andCount)],
      ['OR matches', String(f.apply(rows, tests).length)],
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
      label: 'Grid-wide AND or OR mode',
    });
    void demo;
  },
} satisfies Example;
