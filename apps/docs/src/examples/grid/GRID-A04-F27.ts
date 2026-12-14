import { mountGridDemo } from './_demo/index.js';
import { createViewportRowModel } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createViewportRowModel } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst m = createViewportRowModel<string>();\nconst first = m.subscribe(0, 4);\nm.apply({ revision: first.revision, upserts: [{ index: 0, row: 'Ada' }, { index: 1, row: 'Bob' }] });\nconst second = m.subscribe(1, 5);\nconst late = m.apply({ revision: first.revision, upserts: [{ index: 2, row: 'Late' }] });\nconst fresh = m.apply({ revision: second.revision, upserts: [{ index: 2, row: 'Cy' }] });\nreturn [\n  ['Subscription sent to the server', 'rows ' + second.start + '-' + second.end + ', revision ' + second.revision],\n  ['Delta of the old viewport', late ? 'applied' : 'dropped'],\n  ['Delta of the current viewport', fresh ? 'applied' : 'dropped'],\n  ['Row 0 (scrolled out)', m.getRow(0) ?? 'released'],\n  ['Still missing', m.missing().join(', ')],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Server-owned viewport row model\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A04-F27',
  title: 'Server-owned viewport row model',
  description:
    'A viewport subscription tells the server which ordered range the grid shows. Records and deltas come back tagged with the viewport revision, and stale ones are dropped.',
  expectedBehavior:
    'Scrolling bumps the revision, deltas from an older viewport are ignored and rows outside the range are released.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createViewportRowModel',
      description: 'Viewport subscription state with revision-tagged deltas.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const m = createViewportRowModel<string>();
      const first = m.subscribe(0, 4);
      m.apply({
        revision: first.revision,
        upserts: [
          { index: 0, row: 'Ada' },
          { index: 1, row: 'Bob' },
        ],
      });
      const second = m.subscribe(1, 5);
      const late = m.apply({
        revision: first.revision,
        upserts: [{ index: 2, row: 'Late' }],
      });
      const fresh = m.apply({
        revision: second.revision,
        upserts: [{ index: 2, row: 'Cy' }],
      });
      return [
        [
          'Subscription sent to the server',
          'rows ' +
            second.start +
            '-' +
            second.end +
            ', revision ' +
            second.revision,
        ],
        ['Delta of the old viewport', late ? 'applied' : 'dropped'],
        ['Delta of the current viewport', fresh ? 'applied' : 'dropped'],
        ['Row 0 (scrolled out)', m.getRow(0) ?? 'released'],
        ['Still missing', m.missing().join(', ')],
      ];
    };
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Server-owned viewport row model',
    });
    void demo;
  },
} satisfies Example;
