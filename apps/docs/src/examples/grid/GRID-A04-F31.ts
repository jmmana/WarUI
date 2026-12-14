import { mountGridDemo } from './_demo/index.js';
import { buildGridQueries } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, buildGridQueries } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst q = buildGridQueries({\n  asset: 'people',\n  columns: ['name', 'age', 'city'],\n  select: ['name', 'age'],\n  filters: [{ column: 'age', op: 'gte', value: 30 }, { column: 'city', op: 'contains', value: 'Lon' }],\n  sort: [{ column: 'age', direction: 'desc' }],\n  offset: 0,\n  limit: 50,\n});\nlet blocked = 'accepted';\ntry {\n  buildGridQueries({ asset: 'people', columns: ['name'], filters: [{ column: 'name; DROP TABLE people', op: 'eq', value: 1 }], offset: 0, limit: 1 });\n} catch (error) {\n  blocked = (error as Error).message;\n}\nreturn [\n  ['Page query', q.page.sql],\n  ['Page parameters', JSON.stringify(q.page.params)],\n  ['Count query', q.count.sql],\n  ['Unknown column', blocked],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Browser DuckDB-WASM data source\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A04-F31',
  title: 'Browser DuckDB-WASM data source',
  description:
    'Translates grid descriptors into parameterized queries over configured assets. Row pages and totals come from the same filter so they describe one snapshot, and columns are checked against an allowlist.',
  expectedBehavior:
    'Values are always bound parameters, identifiers must be allowlisted columns, and the page and count queries share the same predicate and parameters.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'buildGridQueries',
      description: 'Parameterized page and count queries for a Parquet asset.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const q = buildGridQueries({
        asset: 'people',
        columns: ['name', 'age', 'city'],
        select: ['name', 'age'],
        filters: [
          { column: 'age', op: 'gte', value: 30 },
          { column: 'city', op: 'contains', value: 'Lon' },
        ],
        sort: [{ column: 'age', direction: 'desc' }],
        offset: 0,
        limit: 50,
      });
      let blocked = 'accepted';
      try {
        buildGridQueries({
          asset: 'people',
          columns: ['name'],
          filters: [{ column: 'name; DROP TABLE people', op: 'eq', value: 1 }],
          offset: 0,
          limit: 1,
        });
      } catch (error) {
        blocked = (error as Error).message;
      }
      return [
        ['Page query', q.page.sql],
        ['Page parameters', JSON.stringify(q.page.params)],
        ['Count query', q.count.sql],
        ['Unknown column', blocked],
      ];
    };
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Browser DuckDB-WASM data source',
    });
    void demo;
  },
} satisfies Example;
