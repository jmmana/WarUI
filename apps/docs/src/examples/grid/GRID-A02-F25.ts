import { mountGridDemo } from './_demo/index.js';
import { GridRendererPool } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridRendererPool } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst recycle = new GridRendererPool('recycle', 5);\nconst remount = new GridRendererPool('remount', 5);\nconst view = (from: number) => Array.from({ length: 10 }, (_, i) => ({ row: from + i, column: 0 }));\nlet peak = 0;\nfor (let from = 0; from < 200; from += 3) {\n  recycle.update(view(from));\n  remount.update(view(from));\n  peak = Math.max(peak, recycle.mountedCount);\n}\n    const pairs: [string, string][] = [\n      ['Visible cells / pool size', '10 / 5'],\n      ['Peak mounted (recycle)', String(peak)],\n      ['Latest cell context', JSON.stringify(recycle.contextOf(198, 0))],\n      ['Stale cell (row 0)', String(recycle.contextOf(0, 0))],\n      ['Disposed (remount)', String(remount.disposed)],\n      ['Mounted (remount)', String(remount.mountedCount)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Framework Renderer Recycling Under Virtualization\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F25',
  title: 'Framework Renderer Recycling Under Virtualization',
  description:
    'Cell renderers are recycled up to a pool size, always receive the new context and are fully disposed in remount mode.',
  expectedBehavior:
    'Scrolling 200 rows keeps the mounted count bounded and remount mode disposes the old instances.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridRendererPool',
      description: 'GridRendererPool',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const recycle = new GridRendererPool('recycle', 5);
    const remount = new GridRendererPool('remount', 5);
    const view = (from: number) =>
      Array.from({ length: 10 }, (_, i) => ({ row: from + i, column: 0 }));
    let peak = 0;
    for (let from = 0; from < 200; from += 3) {
      recycle.update(view(from));
      remount.update(view(from));
      peak = Math.max(peak, recycle.mountedCount);
    }
    const pairs: [string, string][] = [
      ['Visible cells / pool size', '10 / 5'],
      ['Peak mounted (recycle)', String(peak)],
      ['Latest cell context', JSON.stringify(recycle.contextOf(198, 0))],
      ['Stale cell (row 0)', String(recycle.contextOf(0, 0))],
      ['Disposed (remount)', String(remount.disposed)],
      ['Mounted (remount)', String(remount.mountedCount)],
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
      label: 'Framework Renderer Recycling Under Virtualization',
    });
    void demo;
  },
} satisfies Example;
