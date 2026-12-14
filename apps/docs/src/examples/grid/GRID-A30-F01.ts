import { mountGridDemo } from './_demo/index.js';
import { createGridDocsExampleShell } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridDocsExampleShell } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const shell = createGridDocsExampleShell({ id: 'demo', config: { rows: 20 }, apiRefs: ['rowData'], expectedBehavior: 'Grid shows N rows', renderSource: (c) => `grid.rowData = fixture(${String(c.rows)});` });\n    shell.setConfig({ rows: 5 });\n    const pairs: [string, string][] = [\n      ['Config', JSON.stringify(shell.state.config)],\n      ['Source', shell.state.source],\n      ['API refs', shell.apiRefs.join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Docs example shell\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F01',
  title: 'Docs example shell',
  description:
    'A config panel, source tab and API tab driven from one state object.',
  expectedBehavior:
    'Changing a control updates config and generated source together.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridDocsExampleShell',
      description:
        'Docs example shell: config changes regenerate the source and notify listeners together.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const shell = createGridDocsExampleShell({
      id: 'demo',
      config: { rows: 20 },
      apiRefs: ['rowData'],
      expectedBehavior: 'Grid shows N rows',
      renderSource: (c) => `grid.rowData = fixture(${String(c.rows)});`,
    });
    shell.setConfig({ rows: 5 });
    const pairs: [string, string][] = [
      ['Config', JSON.stringify(shell.state.config)],
      ['Source', shell.state.source],
      ['API refs', shell.apiRefs.join(', ')],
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
      label: 'Docs example shell',
    });
    void demo;
  },
} satisfies Example;
