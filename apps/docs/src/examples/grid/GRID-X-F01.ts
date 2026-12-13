import { mountGridDemo } from './_demo/index.js';
import { createGridWorkbook } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridWorkbook } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const w = createGridWorkbook([{ id: 's1', name: 'Sales' }]);\n    w.addSheet({ id: 's2', name: 'Costs' });\n    w.moveSheet('s2', 0);\n    w.activateSheet('s2');\n    w.removeSheet('s2');\n    const pairs: [string, string][] = [\n      ['Sheets', w.sheets.map((s) => s.name).join(', ')],\n      ['Active', w.activeSheet ?? ''],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Workbook sheets bar\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-X-F01',
  title: 'Workbook sheets bar',
  description: 'Sheets add, rename, move and activate with unique names.',
  expectedBehavior: 'Removing the active sheet activates its neighbour.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridWorkbook',
      description:
        'Workbook sheets bar: add, remove, rename, move and activate with unique names.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const w = createGridWorkbook([{ id: 's1', name: 'Sales' }]);
    w.addSheet({ id: 's2', name: 'Costs' });
    w.moveSheet('s2', 0);
    w.activateSheet('s2');
    w.removeSheet('s2');
    const pairs: [string, string][] = [
      ['Sheets', w.sheets.map((s) => s.name).join(', ')],
      ['Active', w.activeSheet ?? ''],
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
      label: 'Workbook sheets bar',
    });
    void demo;
  },
} satisfies Example;
