import { mountGridDemo } from './_demo/index.js';
import { createSharedFormulaEngine } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createSharedFormulaEngine } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const engine = createSharedFormulaEngine();\n    const events: string[] = [];\n    engine.on((e) => events.push(`${e.type}:${e.gridId}`));\n    engine.register('sales', { A1: 120 });\n    const before = engine.read('[sales]A1');\n    engine.unregister('sales');\n    const after = engine.read('[sales]A1');\n    const pairs: [string, string][] = [\n      ['Before', String(before)],\n      ['After unregister', String(after)],\n      ['Events', events.join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Cross-grid references\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F20',
  title: 'Cross-grid references',
  description:
    'Grids that share an engine read each other by grid id and a removed grid breaks the link with an event.',
  expectedBehavior:
    'Reading a registered grid works and unregistering it produces #REF! and an event.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createSharedFormulaEngine',
      description:
        'Shared engine registry: grids with ids reference each other and broken links raise an event.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const engine = createSharedFormulaEngine();
    const events: string[] = [];
    engine.on((e) => events.push(`${e.type}:${e.gridId}`));
    engine.register('sales', { A1: 120 });
    const before = engine.read('[sales]A1');
    engine.unregister('sales');
    const after = engine.read('[sales]A1');
    const pairs: [string, string][] = [
      ['Before', String(before)],
      ['After unregister', String(after)],
      ['Events', events.join(', ')],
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
      label: 'Cross-grid references',
    });
    void demo;
  },
} satisfies Example;
