import { mountGridDemo } from './_demo/index.js';
import { GridPinnedRows } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridPinnedRows } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const p = new GridPinnedRows<string>(() => 32);\n    p.setPinnedRows('top', ['Filter row']);\n    p.setPinnedRows('bottom', ['Total']);\n    const pairs: [string, string][] = [\n      ['Body height', String(p.bodyHeight(400, 40))],\n      ['Body rows', String(p.bodyRowCount(500))],\n      ['aria-rowcount', String(p.ariaRowCount(500))],\n      ['Corner cells', String(p.cornerCells(['Id']).length)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Pinned top and bottom rows\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F10',
  title: 'Pinned top and bottom rows',
  description:
    'Pinned rows reduce the body height and are excluded from its count.',
  expectedBehavior:
    'Body height equals container minus header and pinned rows.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridPinnedRows',
      description:
        'Pinned top/bottom rows excluded from body counts, with a body height helper.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const p = new GridPinnedRows<string>(() => 32);
    p.setPinnedRows('top', ['Filter row']);
    p.setPinnedRows('bottom', ['Total']);
    const pairs: [string, string][] = [
      ['Body height', String(p.bodyHeight(400, 40))],
      ['Body rows', String(p.bodyRowCount(500))],
      ['aria-rowcount', String(p.ariaRowCount(500))],
      ['Corner cells', String(p.cornerCells(['Id']).length)],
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
      label: 'Pinned top and bottom rows',
    });
    void demo;
  },
} satisfies Example;
