import { mountGridDemo } from './_demo/index.js';
import { gridComposeQuery, GridQueryRunner } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridComposeQuery, GridQueryRunner } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst desc = { sort: [{ field: 'name', direction: 'asc' as const }], filters: [{ field: 'age', op: 'gt', value: 18 }], skip: 20, take: 10 };\nlet error = '';\ntry { gridComposeQuery({ ...desc, filters: [{ field: 'name', op: 'regex', value: '^A' }] }, { supportedOps: ['gt', 'eq'] }); } catch (e) { error = (e as Error).message; }\nconst runner = new GridQueryRunner();\nconst slow = runner.run(() => new Promise<string>((res) => setTimeout(() => res('page 1'), 20)));\nconst fast = runner.run(() => Promise.resolve('page 2'));\nconst fastResult = await fast;\nconst slowResult = await slow;\n    const pairs: [string, string][] = [\n      ['Composed query', gridComposeQuery(desc, { supportedOps: ['gt', 'eq'] })],\n      ['Untranslatable filter', error],\n      ['Newer request', String(fastResult.result)],\n      ['Older request cancelled', String(slowResult.cancelled)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Blazor IQueryable Data Source\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F17',
  title: 'Blazor IQueryable Data Source',
  description:
    'Sort, filter and paging compose into one query, untranslatable filters raise an error and superseded requests are cancelled.',
  expectedBehavior:
    'One composed query is produced, a regex filter is refused and the slow request is cancelled.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridComposeQuery',
      description:
        'Composes sort, filter and paging into a single query description; untranslatable filters raise a documented error.',
    },
    {
      kind: 'Function',
      name: 'GridQueryRunner',
      description: 'Superseded requests are cancelled.',
    },
  ],
  sources: gridSources(snippet),
  async render(target) {
    const desc = {
      sort: [{ field: 'name', direction: 'asc' as const }],
      filters: [{ field: 'age', op: 'gt', value: 18 }],
      skip: 20,
      take: 10,
    };
    let error = '';
    try {
      gridComposeQuery(
        { ...desc, filters: [{ field: 'name', op: 'regex', value: '^A' }] },
        { supportedOps: ['gt', 'eq'] },
      );
    } catch (e) {
      error = (e as Error).message;
    }
    const runner = new GridQueryRunner();
    const slow = runner.run(
      () => new Promise<string>((res) => setTimeout(() => res('page 1'), 20)),
    );
    const fast = runner.run(() => Promise.resolve('page 2'));
    const fastResult = await fast;
    const slowResult = await slow;
    const pairs: [string, string][] = [
      [
        'Composed query',
        gridComposeQuery(desc, { supportedOps: ['gt', 'eq'] }),
      ],
      ['Untranslatable filter', error],
      ['Newer request', String(fastResult.result)],
      ['Older request cancelled', String(slowResult.cancelled)],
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
      label: 'Blazor IQueryable Data Source',
    });
    void demo;
  },
} satisfies Example;
