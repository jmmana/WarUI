import { mountGridDemo } from './_demo/index.js';
import { createGridMultiFilter } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridMultiFilter } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const kids = [{ id: 'gt5', test: (v: unknown) => Number(v) > 5 }, { id: 'even', test: (v: unknown) => Number(v) % 2 === 0 }];\n    const pairs: [string, string][] = [\n      ['7 with AND', String(createGridMultiFilter(kids, 'and').test(7))],\n      ['7 with OR', String(createGridMultiFilter(kids, 'or').test(7))],\n      ['8 with AND', String(createGridMultiFilter(kids, 'and').test(8))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Multiple filters on one column\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F49',
  title: 'Multiple filters on one column',
  description:
    'A column can hold several child filters combined with AND or OR.',
  expectedBehavior: 'OR accepts a value either filter accepts.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridMultiFilter',
      description:
        'Several filters on one column combined with AND or OR; disabled children are skipped.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const kids = [
      { id: 'gt5', test: (v: unknown) => Number(v) > 5 },
      { id: 'even', test: (v: unknown) => Number(v) % 2 === 0 },
    ];
    const pairs: [string, string][] = [
      ['7 with AND', String(createGridMultiFilter(kids, 'and').test(7))],
      ['7 with OR', String(createGridMultiFilter(kids, 'or').test(7))],
      ['8 with AND', String(createGridMultiFilter(kids, 'and').test(8))],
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
      label: 'Multiple filters on one column',
    });
    void demo;
  },
} satisfies Example;
