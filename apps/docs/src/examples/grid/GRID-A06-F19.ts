import { mountGridDemo } from './_demo/index.js';
import { GridViewportTracker } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridViewportTracker } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const t = new GridViewportTracker(30, 300, 10000, 4);\n    [100, 400, 900, 1500].forEach((y, i) => t.scroll(y, 16 * (i + 1)));\n    t.frame();\n    t.settle();\n    const e = t.events[0]!;\n    const s = t.events[1]!;\n    const pairs: [string, string][] = [\n      ['Events for 4 scrolls', String(t.events.length)],\n      ['Visible', e.visible.first + ' to ' + e.visible.last],\n      ['Rendered (overscan)', e.rendered.first + ' to ' + e.rendered.last],\n      ['Direction', e.direction],\n      ['Settled velocity', String(s.velocity)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Viewport and rendered-range events\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F19',
  title: 'Viewport and rendered-range events',
  description:
    'Scroll events coalesce per frame; the visible range excludes overscan.',
  expectedBehavior:
    'One event per frame, then a settled event with velocity 0.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridViewportTracker',
      description:
        'Computes visible and rendered (overscan-included) ranges and throttles events to one per frame.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const t = new GridViewportTracker(30, 300, 10000, 4);
    [100, 400, 900, 1500].forEach((y, i) => t.scroll(y, 16 * (i + 1)));
    t.frame();
    t.settle();
    const e = t.events[0]!;
    const s = t.events[1]!;
    const pairs: [string, string][] = [
      ['Events for 4 scrolls', String(t.events.length)],
      ['Visible', e.visible.first + ' to ' + e.visible.last],
      ['Rendered (overscan)', e.rendered.first + ' to ' + e.rendered.last],
      ['Direction', e.direction],
      ['Settled velocity', String(s.velocity)],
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
      label: 'Viewport and rendered-range events',
    });
    void demo;
  },
} satisfies Example;
