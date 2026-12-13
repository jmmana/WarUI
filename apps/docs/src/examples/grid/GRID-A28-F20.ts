import { mountGridDemo } from './_demo/index.js';
import {
  trendSegments,
  smoothTrend,
  trendToCsv,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, trendSegments, smoothTrend, trendToCsv } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const pts = ['1.0', '1.1', '1.2', '1.3'].map((v, i) => ({ version: v, value: 100 - i * 3, resultFile: `results/${v}.json`, commit: `c0ffee${i}` }));\n    const segs = trendSegments(pts, [{ afterVersion: '1.1', text: 'New CI runner', breaksLine: true }]);\n    const pairs: [string, string][] = [\n      ['Segments', segs.map((s) => s.map((p) => p.version).join('+')).join(' | ')],\n      ['Smoothed', smoothTrend(pts.map((p) => p.value), 2).join(', ')],\n      ['CSV rows', String(trendToCsv(pts).split('\\n').length)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Historical trend dashboard\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A28-F20',
  title: 'Historical trend dashboard',
  description:
    'Trend points link to their result file and commit, annotations break the line and smoothing keeps raw values.',
  expectedBehavior:
    'An infrastructure change splits the line in two segments and the data exports as CSV.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'trendSegments',
      description:
        'Splits the series into segments at annotations that break the trend line.',
    },
    {
      kind: 'Function',
      name: 'smoothTrend',
      description:
        'Moving average for display; raw points stay available to the caller.',
    },
    {
      kind: 'Function',
      name: 'trendToCsv',
      description: 'CSV of the chart data with raw file and commit links.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pts = ['1.0', '1.1', '1.2', '1.3'].map((v, i) => ({
      version: v,
      value: 100 - i * 3,
      resultFile: `results/${v}.json`,
      commit: `c0ffee${i}`,
    }));
    const segs = trendSegments(pts, [
      { afterVersion: '1.1', text: 'New CI runner', breaksLine: true },
    ]);
    const pairs: [string, string][] = [
      [
        'Segments',
        segs.map((s) => s.map((p) => p.version).join('+')).join(' | '),
      ],
      [
        'Smoothed',
        smoothTrend(
          pts.map((p) => p.value),
          2,
        ).join(', '),
      ],
      ['CSV rows', String(trendToCsv(pts).split('\n').length)],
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
      label: 'Historical trend dashboard',
    });
    void demo;
  },
} satisfies Example;
