import { mountGridDemo } from './_demo/index.js';
import { buildGridKpiTiles } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, buildGridKpiTiles } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = [{ region: 'EU', amount: 10 }, { region: 'EU', amount: 20 }, { region: 'US', amount: 5 }];\n    const tiles = buildGridKpiTiles(rows, [{ field: 'amount', aggregate: 'sum' }], 'region');\n    const pairs: [string, string][] = [\n      ['Tiles', tiles.map((t) => `${t.key}: ${t.values[0]?.value}`).join(', ')],\n      ['Overall sum', String(buildGridKpiTiles(rows, [{ field: 'amount', aggregate: 'sum' }])[0]?.values[0]?.value)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"KPI summary tiles\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-X-F06',
  title: 'KPI summary tiles',
  description: 'Tiles aggregate columns for all rows or for each split group.',
  expectedBehavior: 'Splitting by region gives a tile per region.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'buildGridKpiTiles',
      description:
        'KPI summary tiles: aggregates per column, optionally split by a field.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { region: 'EU', amount: 10 },
      { region: 'EU', amount: 20 },
      { region: 'US', amount: 5 },
    ];
    const tiles = buildGridKpiTiles(
      rows,
      [{ field: 'amount', aggregate: 'sum' }],
      'region',
    );
    const pairs: [string, string][] = [
      ['Tiles', tiles.map((t) => `${t.key}: ${t.values[0]?.value}`).join(', ')],
      [
        'Overall sum',
        String(
          buildGridKpiTiles(rows, [{ field: 'amount', aggregate: 'sum' }])[0]
            ?.values[0]?.value,
        ),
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
      label: 'KPI summary tiles',
    });
    void demo;
  },
} satisfies Example;
