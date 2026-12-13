import { mountGridDemo } from './_demo/index.js';
import { createGridTools } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridTools } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const tools = createGridTools(\n      [\n        { name: 'sort', scope: 'view', required: ['column'], run: () => 'sorted' },\n        { name: 'delete', scope: 'data', required: [], run: () => 'deleted' },\n      ],\n      { scopes: ['view'] },\n    );\n    const pairs: [string, string][] = [\n      ['Listed', tools.listTools().join(', ')],\n      ['sort without args', JSON.stringify(tools.callTool('sort'))],\n      ['delete (forbidden)', JSON.stringify(tools.callTool('delete'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"WebMCP browser tool registration\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A27-F22',
  title: 'WebMCP browser tool registration',
  description:
    'Tools mirror the command catalogue, are scope limited and validate required arguments.',
  expectedBehavior:
    'Only granted tools are listed and calls with missing arguments fail.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridTools',
      description:
        'Creates a tool registry limited to granted scopes with required-argument validation.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const tools = createGridTools(
      [
        {
          name: 'sort',
          scope: 'view',
          required: ['column'],
          run: () => 'sorted',
        },
        { name: 'delete', scope: 'data', required: [], run: () => 'deleted' },
      ],
      { scopes: ['view'] },
    );
    const pairs: [string, string][] = [
      ['Listed', tools.listTools().join(', ')],
      ['sort without args', JSON.stringify(tools.callTool('sort'))],
      ['delete (forbidden)', JSON.stringify(tools.callTool('delete'))],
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
      label: 'WebMCP browser tool registration',
    });
    void demo;
  },
} satisfies Example;
