import { mountGridDemo } from './_demo/index.js';
import { GridScrollSync } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridScrollSync } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const s = new GridScrollSync();\n    ['left', 'center', 'right'].forEach((p) => s.register(p));\n    s.wheel(0, 90);\n    s.paneScrolled('right', { top: 150, left: 0 });\n    const pairs: [string, string][] = [\n      ['Source top', String(s.getScrollPosition().top)],\n      ['Left pane', String(s.paneOffset('left')?.top)],\n      ['Center pane', String(s.paneOffset('center')?.top)],\n      ['Handler calls', String(s.handlerCalls)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Scroll synchronization across panes\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F11',
  title: 'Scroll synchronization across panes',
  description: 'Wheel over any pane scrolls all panes from one source.',
  expectedBehavior:
    'Every pane reports the same offset and the handler ran once per scroll.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridScrollSync',
      description:
        'Single scroll source; panes follow, wheel is routed to the source, no feedback loops.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s = new GridScrollSync();
    ['left', 'center', 'right'].forEach((p) => s.register(p));
    s.wheel(0, 90);
    s.paneScrolled('right', { top: 150, left: 0 });
    const pairs: [string, string][] = [
      ['Source top', String(s.getScrollPosition().top)],
      ['Left pane', String(s.paneOffset('left')?.top)],
      ['Center pane', String(s.paneOffset('center')?.top)],
      ['Handler calls', String(s.handlerCalls)],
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
      label: 'Scroll synchronization across panes',
    });
    void demo;
  },
} satisfies Example;
