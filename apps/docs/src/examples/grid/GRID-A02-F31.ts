import { mountGridDemo } from './_demo/index.js';
import {
  gridServerRenderRows,
  GridServerController,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridServerRenderRows, GridServerController } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const base = { rows: [{ id: 'a', name: 'Ada' }, { id: 'b', name: 'Linus' }], query: { page: 0 } };\n    const resolvers: ((m: typeof base) => void)[] = [];\n    const c = new GridServerController(base, () => new Promise((r) => resolvers.push(r)));\n    const p1 = c.query({ filter: { name: 'a' } });\n    const p2 = c.query({ filter: { name: 'ada' }, sort: [{ field: 'name', dir: 'asc' }] });\n    resolvers[1]?.({ rows: [{ id: 'a', name: 'Ada' }], query: { page: 0 } });\n    await p2;\n    resolvers[0]?.({ rows: [{ id: 'x', name: 'Stale' }], query: { page: 0 } });\n    await p1;\n    const pairs: [string, string][] = [\n      ['Server markup', gridServerRenderRows(base).length + ' characters, ' + base.rows.length + ' rows'],\n      ['Requests sent', String(c.sent.length)],\n      ['Final rows', c.model.rows.map((r) => r.name).join(', ')],\n      ['Stale response applied', String(c.model.rows.some((r) => r.id === 'x'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"React Server Components integration\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F31',
  title: 'React Server Components integration',
  description:
    'The server renders the first rows; client queries are sent as descriptors.',
  expectedBehavior:
    'Initial markup has rows before hydration; a late response is ignored.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridServerRenderRows',
      description:
        'Renders the initial model to static markup before hydration.',
    },
    {
      kind: 'Function',
      name: 'GridServerController',
      description:
        'Client controller: sends descriptors to the server action; stale responses are dropped.',
    },
  ],
  sources: gridSources(snippet),
  async render(target) {
    const base = {
      rows: [
        { id: 'a', name: 'Ada' },
        { id: 'b', name: 'Linus' },
      ],
      query: { page: 0 },
    };
    const resolvers: ((m: typeof base) => void)[] = [];
    const c = new GridServerController(
      base,
      () => new Promise((r) => resolvers.push(r)),
    );
    const p1 = c.query({ filter: { name: 'a' } });
    const p2 = c.query({
      filter: { name: 'ada' },
      sort: [{ field: 'name', dir: 'asc' }],
    });
    resolvers[1]?.({ rows: [{ id: 'a', name: 'Ada' }], query: { page: 0 } });
    await p2;
    resolvers[0]?.({ rows: [{ id: 'x', name: 'Stale' }], query: { page: 0 } });
    await p1;
    const pairs: [string, string][] = [
      [
        'Server markup',
        gridServerRenderRows(base).length +
          ' characters, ' +
          base.rows.length +
          ' rows',
      ],
      ['Requests sent', String(c.sent.length)],
      ['Final rows', c.model.rows.map((r) => r.name).join(', ')],
      [
        'Stale response applied',
        String(c.model.rows.some((r) => r.id === 'x')),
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
      label: 'React Server Components integration',
    });
    void demo;
  },
} satisfies Example;
