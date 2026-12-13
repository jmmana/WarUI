import { mountGridDemo } from './_demo/index.js';
import { createGridCellSettings } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridCellSettings } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const s = createGridCellSettings({ align: 'left', bold: false }, { price: { align: 'right' } });\n    s.setRowSettings('total', { bold: true });\n    s.setCellSettings('total', 'price', { align: 'center' });\n    const pairs: [string, string][] = [\n      ['Normal name cell', JSON.stringify(s.resolve('r1', 'name'))],\n      ['Normal price cell', JSON.stringify(s.resolve('r1', 'price'))],\n      ['Total price cell', JSON.stringify(s.resolve('total', 'price'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Cascading cell metadata\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F42',
  title: 'Cascading cell metadata',
  description: 'Settings cascade from grid to column, row and cell.',
  expectedBehavior: 'The most specific level wins for each key.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridCellSettings',
      description:
        'Cascading cell metadata: grid defaults, then column, then row, then cell overrides.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s = createGridCellSettings(
      { align: 'left', bold: false },
      { price: { align: 'right' } },
    );
    s.setRowSettings('total', { bold: true });
    s.setCellSettings('total', 'price', { align: 'center' });
    const pairs: [string, string][] = [
      ['Normal name cell', JSON.stringify(s.resolve('r1', 'name'))],
      ['Normal price cell', JSON.stringify(s.resolve('r1', 'price'))],
      ['Total price cell', JSON.stringify(s.resolve('total', 'price'))],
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
      label: 'Cascading cell metadata',
    });
    void demo;
  },
} satisfies Example;
