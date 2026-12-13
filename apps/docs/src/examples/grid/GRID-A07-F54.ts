import { mountGridDemo } from './_demo/index.js';
import { createGridTooltipLoader } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridTooltipLoader } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    let calls = 0;\n    const loader = createGridTooltipLoader((key) => {\n      calls++;\n      return Promise.resolve(`Details for ${key}`);\n    });\n    const [a] = await Promise.all([loader.load('order-7'), loader.load('order-7')]);\n    const pairs: [string, string][] = [\n      ['Tooltip', a ?? ''],\n      ['Requests for two hovers', String(calls)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Asynchronous cell tooltips\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F54',
  title: 'Asynchronous cell tooltips',
  description:
    'Tooltips load on demand, share one request per key and report errors.',
  expectedBehavior: 'Two hovers make one request and a failure retries later.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridTooltipLoader',
      description:
        'Async tooltip loader with delay-agnostic caching, de-duplication and error reporting.',
    },
  ],
  sources: gridSources(snippet),
  async render(target) {
    let calls = 0;
    const loader = createGridTooltipLoader((key) => {
      calls++;
      return Promise.resolve(`Details for ${key}`);
    });
    const [a] = await Promise.all([
      loader.load('order-7'),
      loader.load('order-7'),
    ]);
    const pairs: [string, string][] = [
      ['Tooltip', a ?? ''],
      ['Requests for two hovers', String(calls)],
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
      label: 'Asynchronous cell tooltips',
    });
    void demo;
  },
} satisfies Example;
