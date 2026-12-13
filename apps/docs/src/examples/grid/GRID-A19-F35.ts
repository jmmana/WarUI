import { mountGridDemo } from './_demo/index.js';
import { createDragAcrossPages } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createDragAcrossPages } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst visited: number[] = [];\nconst drag = createDragAcrossPages({ rowDragAcrossPages: true, pageHoverDelay: 500, pageCount: () => 3, goToPage: (page) => void visited.push(page) });\ndrag.begin(['row-7'], 0, 4);\ndrag.hoverPager('next');\ndrag.tick(1000);\nconst dropped = drag.drop(3);\ndrag.begin(['row-8'], 0, 1);\ndrag.hoverPager('next');\ndrag.tick(500);\nconst back = drag.cancel();\nconst pairs: [string, string][] = [\n  ['Pages visited while hovering Next', visited.slice(0, 2).join(', ')],\n  ['Drop', JSON.stringify(dropped)],\n  ['Cancel returns to', JSON.stringify(back)],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Drag rows across pages\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A19-F35',
  title: 'Drag rows across pages',
  description:
    'Hovering the pager buttons during a row drag switches the page after a delay so rows move across pages.',
  expectedBehavior:
    'Pages switch after the delay, the drop reports the final page and index, and cancelling returns the row to its page.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createDragAcrossPages',
      description:
        'Creates the controller with rowDragAcrossPages and pageHoverDelay.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const visited: number[] = [];
    const drag = createDragAcrossPages({
      rowDragAcrossPages: true,
      pageHoverDelay: 500,
      pageCount: () => 3,
      goToPage: (page) => void visited.push(page),
    });
    drag.begin(['row-7'], 0, 4);
    drag.hoverPager('next');
    drag.tick(1000);
    const dropped = drag.drop(3);
    drag.begin(['row-8'], 0, 1);
    drag.hoverPager('next');
    drag.tick(500);
    const back = drag.cancel();
    const pairs: [string, string][] = [
      ['Pages visited while hovering Next', visited.slice(0, 2).join(', ')],
      ['Drop', JSON.stringify(dropped)],
      ['Cancel returns to', JSON.stringify(back)],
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
      label: 'Drag rows across pages',
    });
    void demo;
  },
} satisfies Example;
