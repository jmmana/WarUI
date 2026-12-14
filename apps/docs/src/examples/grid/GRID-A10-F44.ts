import { mountGridDemo } from './_demo/index.js';
import { configureGridOperatorMenu } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, configureGridOperatorMenu } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const menu = configureGridOperatorMenu(['equals', 'contains', 'startsWith', 'gt'], { allowed: ['equals', 'contains', 'gt'], labels: { gt: 'Greater than' }, order: ['gt', 'contains'] });\n    const pairs: [string, string][] = [\n      ['Menu', menu.map((o) => o.label).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Configurable operator menus\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F44',
  title: 'Configurable operator menus',
  description:
    'The operator list can be restricted, relabelled and reordered per column.',
  expectedBehavior:
    'Order puts chosen operators first and labels override ids.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'configureGridOperatorMenu',
      description:
        'Configures the operator menu: allowed set, custom labels and order.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const menu = configureGridOperatorMenu(
      ['equals', 'contains', 'startsWith', 'gt'],
      {
        allowed: ['equals', 'contains', 'gt'],
        labels: { gt: 'Greater than' },
        order: ['gt', 'contains'],
      },
    );
    const pairs: [string, string][] = [
      ['Menu', menu.map((o) => o.label).join(', ')],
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
      label: 'Configurable operator menus',
    });
    void demo;
  },
} satisfies Example;
