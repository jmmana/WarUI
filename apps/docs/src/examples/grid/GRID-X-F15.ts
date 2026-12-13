import { mountGridDemo } from './_demo/index.js';
import { createGridDocumentHost } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridDocumentHost } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const host = createGridDocumentHost({ id: 'main-window' });\n    host.attachListener('pointermove');\n    host.attachListener('keydown');\n    host.moveToDocument({ id: 'popout-window' });\n    const pairs: [string, string][] = [\n      ['Owner', host.ownerDocument.id],\n      ['Listeners on main', String(host.listenersOn('main-window').length)],\n      ['Listeners on popout', host.listenersOn('popout-window').join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Grid inside iframes and popouts\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-X-F15',
  title: 'Grid inside iframes and popouts',
  description: 'A grid moves to another document and its listeners follow.',
  expectedBehavior:
    'Listeners are rebound to the popout and the move is reported once.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridDocumentHost',
      description:
        'Tracks which document owns a grid (main page, iframe or popout) and moves it, keeping listeners in step.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const host = createGridDocumentHost({ id: 'main-window' });
    host.attachListener('pointermove');
    host.attachListener('keydown');
    host.moveToDocument({ id: 'popout-window' });
    const pairs: [string, string][] = [
      ['Owner', host.ownerDocument.id],
      ['Listeners on main', String(host.listenersOn('main-window').length)],
      ['Listeners on popout', host.listenersOn('popout-window').join(', ')],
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
      label: 'Grid inside iframes and popouts',
    });
    void demo;
  },
} satisfies Example;
