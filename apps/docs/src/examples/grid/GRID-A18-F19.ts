import { mountGridDemo } from './_demo/index.js';
import {
  gridPivotChartModel,
  GridPivotChartLink,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridPivotChartModel, GridPivotChartLink } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = [\n  { path: ['North'], value: 30 }, { path: ['North', 'Lima'], value: 10 }, { path: ['North', 'Cusco'], value: 20 },\n  { path: ['South'], value: 5, collapsed: true }, { path: [], value: 35, total: true },\n];\nconst link = new GridPivotChartLink(rows, { levels: 1, includeTotals: true });\nlink.onRecompute([{ path: ['North'], value: 31 }, { path: ['South'], value: 6 }]);\nlink.onRecompute([{ path: ['North'], value: 32 }, { path: ['South'], value: 7 }]);\nlink.flush();\nconst updatesLinked = link.updates;\nlink.unlinkChart();\nlink.onRecompute([{ path: ['North'], value: 99 }]);\nlink.flush();\n    const pairs: [string, string][] = [\n      ['Level 2 categories', gridPivotChartModel(rows, { levels: 2 }).categories.join(', ')],\n      ['Level 1 + totals', gridPivotChartModel(rows, { levels: 1, includeTotals: true }).categories.join(', ')],\n      ['Updates after 2 recomputes', String(updatesLinked)],\n      ['Chart values', link.model.series[0]?.values.join(', ') ?? ''],\n      ['Updates after unlink', String(link.updates)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Linked Charts from Pivot Results\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F19',
  title: 'Linked Charts from Pivot Results',
  description:
    'A linked chart follows the pivot level, charts collapsed groups as aggregates, debounces updates and ignores changes once unlinked.',
  expectedBehavior:
    'Two recomputes produce one chart update and the unlinked chart stays still.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridPivotChartModel',
      description:
        'Chart model at the selected level; collapsed groups are charted as their aggregate; totals optional.',
    },
    {
      kind: 'Function',
      name: 'GridPivotChartLink',
      description:
        'Linked chart debounced to one update per pivot recompute; unlinked charts ignore changes.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { path: ['North'], value: 30 },
      { path: ['North', 'Lima'], value: 10 },
      { path: ['North', 'Cusco'], value: 20 },
      { path: ['South'], value: 5, collapsed: true },
      { path: [], value: 35, total: true },
    ];
    const link = new GridPivotChartLink(rows, {
      levels: 1,
      includeTotals: true,
    });
    link.onRecompute([
      { path: ['North'], value: 31 },
      { path: ['South'], value: 6 },
    ]);
    link.onRecompute([
      { path: ['North'], value: 32 },
      { path: ['South'], value: 7 },
    ]);
    link.flush();
    const updatesLinked = link.updates;
    link.unlinkChart();
    link.onRecompute([{ path: ['North'], value: 99 }]);
    link.flush();
    const pairs: [string, string][] = [
      [
        'Level 2 categories',
        gridPivotChartModel(rows, { levels: 2 }).categories.join(', '),
      ],
      [
        'Level 1 + totals',
        gridPivotChartModel(rows, {
          levels: 1,
          includeTotals: true,
        }).categories.join(', '),
      ],
      ['Updates after 2 recomputes', String(updatesLinked)],
      ['Chart values', link.model.series[0]?.values.join(', ') ?? ''],
      ['Updates after unlink', String(link.updates)],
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
      label: 'Linked Charts from Pivot Results',
    });
    void demo;
  },
} satisfies Example;
