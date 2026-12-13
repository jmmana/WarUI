import { mountGridDemo } from './_demo/index.js';
import { createFormulaBar } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createFormulaBar } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const cells: Record<string, string> = { A1: '=SUM(1,2)', C3: 'Total' };\n    const bar = createFormulaBar((a) => cells[a] ?? '', (a, t) => { cells[a] = t; });\n    bar.type('=SUM(1,2,3)');\n    bar.escape();\n    const restored = bar.state.draft;\n    bar.goTo('c3');\n    const pairs: [string, string][] = [\n      ['After Escape', restored],\n      ['Name box C3', `${bar.state.address}: ${bar.state.draft}`],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Formula bar with name box\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F28',
  title: 'Formula bar with name box',
  description:
    'The bar shows the active address and raw content, the name box jumps to a cell and Escape restores the original text.',
  expectedBehavior:
    'Typing changes the draft and Escape restores it, and the name box moves the selection.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createFormulaBar',
      description:
        'Headless formula bar with name box: address, raw content, escape to restore, name box navigation.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const cells: Record<string, string> = { A1: '=SUM(1,2)', C3: 'Total' };
    const bar = createFormulaBar(
      (a) => cells[a] ?? '',
      (a, t) => {
        cells[a] = t;
      },
    );
    bar.type('=SUM(1,2,3)');
    bar.escape();
    const restored = bar.state.draft;
    bar.goTo('c3');
    const pairs: [string, string][] = [
      ['After Escape', restored],
      ['Name box C3', `${bar.state.address}: ${bar.state.draft}`],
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
      label: 'Formula bar with name box',
    });
    void demo;
  },
} satisfies Example;
