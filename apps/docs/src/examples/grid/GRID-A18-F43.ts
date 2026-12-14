import { mountGridDemo } from './_demo/index.js';
import {
  gridOlapFieldList,
  gridBuildMdx,
  gridOlapRun,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridOlapFieldList, gridBuildMdx, gridOlapRun } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst make = (query: () => Promise<readonly (readonly number[])[]>) => ({\n  config: { catalog: 'AdventureWorks', cube: 'Sales' },\n  metadata: () => Promise.resolve({ dimensions: ['Region', 'Product'], hierarchies: ['Date.Calendar'], measures: ['Amount', 'Quantity'] }),\n  query,\n});\nconst ok = await gridOlapRun(make(() => Promise.resolve([[10, 2], [20, 5]])), ['Region'], ['Amount', 'Quantity']);\nconst down = await gridOlapRun(make(() => Promise.reject(new Error('server unavailable'))), ['Region'], ['Amount']);\nconst slow = await gridOlapRun(make(() => new Promise(() => undefined)), ['Region'], ['Amount'], 20);\nconst fields = await gridOlapFieldList(make(() => Promise.resolve([])));\n    const pairs: [string, string][] = [\n      ['Field chooser', fields.map((f) => f.kind + ':' + f.name).join(', ')],\n      ['Query', gridBuildMdx({ catalog: 'AdventureWorks', cube: 'Sales' }, ['Region'], ['Amount'])],\n      ['Result', JSON.stringify(ok.data)],\n      ['Error', down.error ?? ''],\n      ['Timeout', slow.error ?? ''],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Pivot bound to OLAP cubes\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F43',
  title: 'Pivot bound to OLAP cubes',
  description:
    'An OLAP adapter exposes cube metadata to the field chooser, sends a query per layout and reports errors and timeouts.',
  expectedBehavior:
    'Fields come from the cube and a failing or slow query is reported without breaking the pivot.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridOlapFieldList',
      description:
        'Field chooser entries: the cubes dimensions, hierarchies and measures.',
    },
    {
      kind: 'Function',
      name: 'gridBuildMdx',
      description: 'gridBuildMdx',
    },
    {
      kind: 'Function',
      name: 'gridOlapRun',
      description:
        'Each layout change sends a query; errors and timeouts are reported without breaking the pivot.',
    },
  ],
  sources: gridSources(snippet),
  async render(target) {
    const make = (query: () => Promise<readonly (readonly number[])[]>) => ({
      config: { catalog: 'AdventureWorks', cube: 'Sales' },
      metadata: () =>
        Promise.resolve({
          dimensions: ['Region', 'Product'],
          hierarchies: ['Date.Calendar'],
          measures: ['Amount', 'Quantity'],
        }),
      query,
    });
    const ok = await gridOlapRun(
      make(() =>
        Promise.resolve([
          [10, 2],
          [20, 5],
        ]),
      ),
      ['Region'],
      ['Amount', 'Quantity'],
    );
    const down = await gridOlapRun(
      make(() => Promise.reject(new Error('server unavailable'))),
      ['Region'],
      ['Amount'],
    );
    const slow = await gridOlapRun(
      make(() => new Promise(() => undefined)),
      ['Region'],
      ['Amount'],
      20,
    );
    const fields = await gridOlapFieldList(make(() => Promise.resolve([])));
    const pairs: [string, string][] = [
      ['Field chooser', fields.map((f) => f.kind + ':' + f.name).join(', ')],
      [
        'Query',
        gridBuildMdx(
          { catalog: 'AdventureWorks', cube: 'Sales' },
          ['Region'],
          ['Amount'],
        ),
      ],
      ['Result', JSON.stringify(ok.data)],
      ['Error', down.error ?? ''],
      ['Timeout', slow.error ?? ''],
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
      label: 'Pivot bound to OLAP cubes',
    });
    void demo;
  },
} satisfies Example;
