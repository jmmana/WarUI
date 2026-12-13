import { mountGridDemo } from './_demo/index.js';
import { GridDevtoolsBridge, usePreactGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridDevtoolsBridge, usePreactGrid } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    GridDevtoolsBridge.active = 0;\n    const bridge = new GridDevtoolsBridge();\n    bridge.enableGridDevtools();\n    let snap = '';\n    const off = bridge.inspect((s) => { snap = JSON.stringify(s.sort); });\n    const order = usePreactGrid([{ id: '1', name: 'Zed' }, { id: '2', name: 'Amy' }], bridge).sort('asc');\n    const during = GridDevtoolsBridge.active;\n    off();\n    const pairs: [string, string][] = [\n      ['Rendered order', order.join(', ')],\n      ['Inspector snapshot', snap],\n      ['Subscriptions while mounted', String(during)],\n      ['Subscriptions after unmount', String(GridDevtoolsBridge.active)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Preact adapter and local DevTools bridge\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F41',
  title: 'Preact adapter and local DevTools bridge',
  description:
    'The bridge mirrors grid state locally and unsubscribes cleanly.',
  expectedBehavior:
    'Sort snapshot reaches the inspector; disabling drops the subscription.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridDevtoolsBridge',
      description:
        'Local-only devtools bridge with an active subscription counter; nothing leaves the page.',
    },
    {
      kind: 'Function',
      name: 'usePreactGrid',
      description:
        'Preact-style grid hook state: sorting updates rows and publishes to the bridge.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    GridDevtoolsBridge.active = 0;
    const bridge = new GridDevtoolsBridge();
    bridge.enableGridDevtools();
    let snap = '';
    const off = bridge.inspect((s) => {
      snap = JSON.stringify(s.sort);
    });
    const order = usePreactGrid(
      [
        { id: '1', name: 'Zed' },
        { id: '2', name: 'Amy' },
      ],
      bridge,
    ).sort('asc');
    const during = GridDevtoolsBridge.active;
    off();
    const pairs: [string, string][] = [
      ['Rendered order', order.join(', ')],
      ['Inspector snapshot', snap],
      ['Subscriptions while mounted', String(during)],
      ['Subscriptions after unmount', String(GridDevtoolsBridge.active)],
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
      label: 'Preact adapter and local DevTools bridge',
    });
    void demo;
  },
} satisfies Example;
