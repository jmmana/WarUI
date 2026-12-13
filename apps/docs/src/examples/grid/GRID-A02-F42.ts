import { mountGridDemo } from './_demo/index.js';
import { GridReactiveController } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridReactiveController } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    let updates = 0;\n    const c = new GridReactiveController({ addController: () => undefined, requestUpdate: () => { updates++; } });\n    c.setRows([{ id: '1', name: 'Mia' }, { id: '2', name: 'Ben' }]);\n    c.sort('asc');\n    c.hostConnected(); c.hostDisconnected(); c.hostConnected();\n    const pairs: [string, string][] = [\n      ['Order after sort', c.rows.map((r) => r.name).join(', ')],\n      ['Header', c.headerState()],\n      ['Host updates requested', String(updates)],\n      ['Subscriptions after reconnect', String(c.subscriptions)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Lit reactive controller\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F42',
  title: 'Lit reactive controller',
  description:
    'The controller schedules host updates and tracks slice subscriptions.',
  expectedBehavior:
    'Sorting updates order and header state; reconnect keeps two subscriptions.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridReactiveController',
      description:
        'Lit-style reactive controller: data changes schedule host updates; reconnect keeps one subscription per slice.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let updates = 0;
    const c = new GridReactiveController({
      addController: () => undefined,
      requestUpdate: () => {
        updates++;
      },
    });
    c.setRows([
      { id: '1', name: 'Mia' },
      { id: '2', name: 'Ben' },
    ]);
    c.sort('asc');
    c.hostConnected();
    c.hostDisconnected();
    c.hostConnected();
    const pairs: [string, string][] = [
      ['Order after sort', c.rows.map((r) => r.name).join(', ')],
      ['Header', c.headerState()],
      ['Host updates requested', String(updates)],
      ['Subscriptions after reconnect', String(c.subscriptions)],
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
      label: 'Lit reactive controller',
    });
    void demo;
  },
} satisfies Example;
