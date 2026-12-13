import { mountGridDemo } from './_demo/index.js';
import { createGridDevtoolsRegistry } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridDevtoolsRegistry } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const reg = createGridDevtoolsRegistry();\n    let rows = 10;\n    reg.registerForDevtools('orders', () => ({ id: 'orders', rowCount: rows, version: '1.0' }));\n    const off = reg.registerForDevtools('users', () => ({ id: 'users', rowCount: 3, version: '1.0' }));\n    rows = 25;\n    const before = reg.snapshot().map((e) => `${e.id}:${e.rowCount}`).join(', ');\n    off();\n    const pairs: [string, string][] = [\n      ['Panel', before],\n      ['After unregister', String(reg.snapshot().length)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Multi-grid devtools\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F40',
  title: 'Multi-grid devtools',
  description: 'Every registered grid appears in one panel with live state.',
  expectedBehavior:
    'Snapshots reflect the current row counts and unregistering removes a grid.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridDevtoolsRegistry',
      description: 'Registry behind the multi-grid devtools panel.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const reg = createGridDevtoolsRegistry();
    let rows = 10;
    reg.registerForDevtools('orders', () => ({
      id: 'orders',
      rowCount: rows,
      version: '1.0',
    }));
    const off = reg.registerForDevtools('users', () => ({
      id: 'users',
      rowCount: 3,
      version: '1.0',
    }));
    rows = 25;
    const before = reg
      .snapshot()
      .map((e) => `${e.id}:${e.rowCount}`)
      .join(', ');
    off();
    const pairs: [string, string][] = [
      ['Panel', before],
      ['After unregister', String(reg.snapshot().length)],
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
      label: 'Multi-grid devtools',
    });
    void demo;
  },
} satisfies Example;
