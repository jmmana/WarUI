import { mountGridDemo } from './_demo/index.js';
import { GridContainerLayout } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridContainerLayout } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const l = new GridContainerLayout('auto', 600);\n    for (let i = 0; i < 20; i++) l.resized(800 + i, 400);\n    l.frame();\n    const small = l.bodyHeight(400);\n    const big = l.bodyHeight(900);\n    const pairs: [string, string][] = [\n      ['Resizes', '20'],\n      ['Layouts', String(l.layouts)],\n      ['400px content', small.height + 'px, scrollbar ' + small.innerScroll],\n      ['900px content', big.height + 'px, scrollbar ' + big.innerScroll],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Container resize and sizing modes\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F20',
  title: 'Container resize and sizing modes',
  description:
    'Resizes are coalesced per frame; auto mode caps the body height.',
  expectedBehavior:
    'Twenty resizes make one layout; 900px of content scrolls inside a 600px cap.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridContainerLayout',
      description:
        'Coalesces container resizes to one layout per frame and resolves the body height by sizing mode.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const l = new GridContainerLayout('auto', 600);
    for (let i = 0; i < 20; i++) l.resized(800 + i, 400);
    l.frame();
    const small = l.bodyHeight(400);
    const big = l.bodyHeight(900);
    const pairs: [string, string][] = [
      ['Resizes', '20'],
      ['Layouts', String(l.layouts)],
      ['400px content', small.height + 'px, scrollbar ' + small.innerScroll],
      ['900px content', big.height + 'px, scrollbar ' + big.innerScroll],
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
      label: 'Container resize and sizing modes',
    });
    void demo;
  },
} satisfies Example;
