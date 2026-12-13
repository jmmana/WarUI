import { mountGridDemo } from './_demo/index.js';
import {
  gridSeriesFor,
  gridSparklineText,
  gridSparkPointRows,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridSeriesFor, gridSparklineText, gridSparkPointRows } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = [\n  { g: 'A', month: '2', v: 5 }, { g: 'A', month: '1', v: 1 }, { g: 'A', month: '4', v: 9 }, { g: 'B', month: '1', v: 7 },\n];\nconst months = ['4', '2', '1', '3'];\nconst a = gridSeriesFor(rows, { field: 'g', key: 'A' }, 'month', 'v', months);\nconst b = gridSeriesFor(rows, { field: 'g', key: 'B' }, 'month', 'v', months);\n    const pairs: [string, string][] = [\n      ['Group A points', a.map((p) => p.key + '=' + String(p.value)).join(', ')],\n      ['Group A sparkline', gridSparklineText(a)],\n      ['Group B sparkline', gridSparklineText(b)],\n      ['Drill A / month 2', JSON.stringify(gridSparkPointRows(rows, { field: 'g', key: 'A' }, 'month', '2'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Sparklines in Pivot Cells\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F14',
  title: 'Sparklines in Pivot Cells',
  description:
    'Series aggregation builds an ordered point series per group, shows missing points as gaps and drills down per point.',
  expectedBehavior: 'Month 3 is missing and renders as a gap in group A.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridSeriesFor',
      description:
        'Series points ordered by the series key using the column key comparator; missing keys appear as gaps (null).',
    },
    {
      kind: 'Function',
      name: 'gridSparklineText',
      description:
        'Text rendering of a sparkline using block glyphs; gaps render as a space.',
    },
    {
      kind: 'Function',
      name: 'gridSparkPointRows',
      description:
        'Point-level drill-down: rows matching both the group and the point key.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { g: 'A', month: '2', v: 5 },
      { g: 'A', month: '1', v: 1 },
      { g: 'A', month: '4', v: 9 },
      { g: 'B', month: '1', v: 7 },
    ];
    const months = ['4', '2', '1', '3'];
    const a = gridSeriesFor(
      rows,
      { field: 'g', key: 'A' },
      'month',
      'v',
      months,
    );
    const b = gridSeriesFor(
      rows,
      { field: 'g', key: 'B' },
      'month',
      'v',
      months,
    );
    const pairs: [string, string][] = [
      [
        'Group A points',
        a.map((p) => p.key + '=' + String(p.value)).join(', '),
      ],
      ['Group A sparkline', gridSparklineText(a)],
      ['Group B sparkline', gridSparklineText(b)],
      [
        'Drill A / month 2',
        JSON.stringify(
          gridSparkPointRows(rows, { field: 'g', key: 'A' }, 'month', '2'),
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
      label: 'Sparklines in Pivot Cells',
    });
    void demo;
  },
} satisfies Example;
