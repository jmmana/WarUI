import { mountGridDemo } from './_demo/index.js';
import { createGridDocsMcpTools } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridDocsMcpTools } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const t = createGridDocsMcpTools([{ id: 'sorting', version: '1.0', text: 'Sort rows by column', framework: 'react' }, { id: 'filtering', version: '1.1', text: 'Filter rows by value' }]);\n    const pairs: [string, string][] = [\n      ['search_docs(\"rows\")', t.search_docs('rows').join(', ')],\n      ['get_example sorting/vue', String(t.get_example('sorting', 'vue'))],\n      ['list_versions', t.list_versions().join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Docs MCP tools\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F28',
  title: 'Docs MCP tools',
  description: 'Agents search the docs, fetch an example and list versions.',
  expectedBehavior:
    'Search returns ids and framework filters apply to examples.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridDocsMcpTools',
      description:
        'Tool handlers for a documentation MCP server (search_docs, get_example, list_versions).',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const t = createGridDocsMcpTools([
      {
        id: 'sorting',
        version: '1.0',
        text: 'Sort rows by column',
        framework: 'react',
      },
      { id: 'filtering', version: '1.1', text: 'Filter rows by value' },
    ]);
    const pairs: [string, string][] = [
      ['search_docs("rows")', t.search_docs('rows').join(', ')],
      ['get_example sorting/vue', String(t.get_example('sorting', 'vue'))],
      ['list_versions', t.list_versions().join(', ')],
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
      label: 'Docs MCP tools',
    });
    void demo;
  },
} satisfies Example;
