import { mountGridDemo } from './_demo/index.js';
import { resolveGridStarterTemplate } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, resolveGridStarterTemplate } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const a = resolveGridStarterTemplate({ framework: 'react', withTests: true });\n    const b = resolveGridStarterTemplate({ framework: 'vue', typescript: false });\n    const pairs: [string, string][] = [\n      ['react + tests', Object.keys(a.files).join(', ')],\n      ['vue js', Object.keys(b.files).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Starter templates per framework\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F06',
  title: 'Starter templates per framework',
  description: 'The template manifest resolves files from framework and flags.',
  expectedBehavior: 'Flags change the extension and add a test file.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'resolveGridStarterTemplate',
      description: 'Resolves starter template files for create-wargrid flags.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const a = resolveGridStarterTemplate({
      framework: 'react',
      withTests: true,
    });
    const b = resolveGridStarterTemplate({
      framework: 'vue',
      typescript: false,
    });
    const pairs: [string, string][] = [
      ['react + tests', Object.keys(a.files).join(', ')],
      ['vue js', Object.keys(b.files).join(', ')],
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
      label: 'Starter templates per framework',
    });
    void demo;
  },
} satisfies Example;
