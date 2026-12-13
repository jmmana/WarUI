import { mountGridDemo } from './_demo/index.js';
import { createGridTestIds } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridTestIds } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const ids = createGridTestIds({ prefix: 'orders' });\n    const pairs: [string, string][] = [\n      ['Header', JSON.stringify(ids.header('total'))],\n      ['Cell', JSON.stringify(ids.cell('r7', 'total'))],\n      ['Disabled', JSON.stringify(createGridTestIds(false).row('r7'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Test id attributes\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F29',
  title: 'Test id attributes',
  description: 'Headers, rows and cells get stable ids for end-to-end tests.',
  expectedBehavior: 'Ids follow documented patterns and can be disabled.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridTestIds',
      description:
        'Builds stable test id attributes such as grid-header-{colId} and grid-cell-{rowId}-{colId}.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const ids = createGridTestIds({ prefix: 'orders' });
    const pairs: [string, string][] = [
      ['Header', JSON.stringify(ids.header('total'))],
      ['Cell', JSON.stringify(ids.cell('r7', 'total'))],
      ['Disabled', JSON.stringify(createGridTestIds(false).row('r7'))],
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
      label: 'Test id attributes',
    });
    void demo;
  },
} satisfies Example;
