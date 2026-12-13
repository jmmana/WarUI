import { mountGridDemo } from './_demo/index.js';
import { createGridFilterCommands } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridFilterCommands } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const ran: string[] = [];\n    const c = createGridFilterCommands();\n    c.register('clearFilters', (g) => ran.push(g), 'Ctrl+Shift+F');\n    const noGrid = c.execute('clearFilters');\n    c.setActiveGrid('orders');\n    c.handleShortcut('Ctrl+Shift+F');\n    const pairs: [string, string][] = [\n      ['Without active grid', String(noGrid)],\n      ['After shortcut on orders', ran.join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Filter commands and hosts\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F45',
  title: 'Filter commands and hosts',
  description:
    'Commands run on the active grid from code or a keyboard shortcut.',
  expectedBehavior: 'Nothing runs without an active grid.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridFilterCommands',
      description:
        'Filter commands with shortcuts and a host that runs them for the active grid.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const ran: string[] = [];
    const c = createGridFilterCommands();
    c.register('clearFilters', (g) => ran.push(g), 'Ctrl+Shift+F');
    const noGrid = c.execute('clearFilters');
    c.setActiveGrid('orders');
    c.handleShortcut('Ctrl+Shift+F');
    const pairs: [string, string][] = [
      ['Without active grid', String(noGrid)],
      ['After shortcut on orders', ran.join(', ')],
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
      label: 'Filter commands and hosts',
    });
    void demo;
  },
} satisfies Example;
