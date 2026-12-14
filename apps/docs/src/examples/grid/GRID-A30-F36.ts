import { mountGridDemo } from './_demo/index.js';
import { createGridMcpScaffoldTools } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridMcpScaffoldTools } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const t = createGridMcpScaffoldTools();\n    const s = t.scaffold_grid({ framework: 'vue', description: 'Orders', dataShape: { id: 'string', total: 'number' } });\n    const pairs: [string, string][] = [\n      ['Columns', s.columns.map((c) => `${c.header}:${c.type}`).join(', ')],\n      ['Upgrade 1 to 3 steps', String(t.upgrade_plan({ from: 1, to: 3 }).steps.length)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"MCP scaffold and upgrade tools\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F36',
  title: 'MCP scaffold and upgrade tools',
  description: 'Agents scaffold a grid from a data shape and plan upgrades.',
  expectedBehavior:
    'Columns follow the shape and the plan has a step per major.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridMcpScaffoldTools',
      description: 'MCP scaffold_grid and upgrade_plan handlers.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const t = createGridMcpScaffoldTools();
    const s = t.scaffold_grid({
      framework: 'vue',
      description: 'Orders',
      dataShape: { id: 'string', total: 'number' },
    });
    const pairs: [string, string][] = [
      ['Columns', s.columns.map((c) => `${c.header}:${c.type}`).join(', ')],
      [
        'Upgrade 1 to 3 steps',
        String(t.upgrade_plan({ from: 1, to: 3 }).steps.length),
      ],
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
      label: 'MCP scaffold and upgrade tools',
    });
    void demo;
  },
} satisfies Example;
