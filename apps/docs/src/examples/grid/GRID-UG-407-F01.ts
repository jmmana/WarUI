import { mountGridDemo } from './_demo/index.js';
import { createGridScrollerHost } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridScrollerHost } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const events: number[] = [];\n    const host = createGridScrollerHost(() => undefined);\n    host.onScroll((p) => events.push(p.top));\n    host.scrollToRow(10);\n    const pairs: [string, string][] = [\n      ['Scroll position', JSON.stringify(host.getScroll())],\n      ['Scroll events', events.join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Custom scroller hook\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-UG-407-F01',
  title: 'Custom scroller hook',
  description:
    'A scroller hook drives the viewport through a small context and cleans up.',
  expectedBehavior: 'Scrolling to a row converts it to a pixel offset.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridScrollerHost',
      description:
        'Scroll handler hook: a custom scroller drives the viewport and returns a cleanup function.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const events: number[] = [];
    const host = createGridScrollerHost(() => undefined);
    host.onScroll((p) => events.push(p.top));
    host.scrollToRow(10);
    const pairs: [string, string][] = [
      ['Scroll position', JSON.stringify(host.getScroll())],
      ['Scroll events', events.join(', ')],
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
      label: 'Custom scroller hook',
    });
    void demo;
  },
} satisfies Example;
