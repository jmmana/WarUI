import { mountGridDemo } from './_demo/index.js';
import { createGridFactory } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridFactory } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const f = createGridFactory({ defaults: { pageSize: 25, sortable: true }, cellRenderers: { badge: 'BadgeCell' } });\n    const a = f.createGrid();\n    const b = f.createGrid({ pageSize: 10 });\n    const pairs: [string, string][] = [\n      ['Grid A page size', String(a.pageSize)],\n      ['Grid B page size', String(b.pageSize)],\n      ['Shared renderers', Object.keys(b.cellRenderers).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"App-wide grid factory\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F41',
  title: 'App-wide grid factory',
  description:
    'Defaults and renderers are shared by every grid the factory creates.',
  expectedBehavior:
    'Per-grid options override defaults while renderers are shared.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridFactory',
      description:
        'App-wide factory: shared defaults and renderer registry merged into every created grid.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const f = createGridFactory({
      defaults: { pageSize: 25, sortable: true },
      cellRenderers: { badge: 'BadgeCell' },
    });
    const a = f.createGrid();
    const b = f.createGrid({ pageSize: 10 });
    const pairs: [string, string][] = [
      ['Grid A page size', String(a.pageSize)],
      ['Grid B page size', String(b.pageSize)],
      ['Shared renderers', Object.keys(b.cellRenderers).join(', ')],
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
      label: 'App-wide grid factory',
    });
    void demo;
  },
} satisfies Example;
