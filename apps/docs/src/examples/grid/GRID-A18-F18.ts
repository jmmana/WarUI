import { mountGridDemo } from './_demo/index.js';
import {
  gridInferCategoryColumn,
  gridCreateRangeChart,
  gridCombineRanges,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridInferCategoryColumn, gridCreateRangeChart, gridCombineRanges } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst sel = { columns: ['region', 'q1', 'q2'], rows: [{ region: 'North', q1: 10, q2: 12 }, { region: 'South', q1: 7, q2: 9 }] };\nconst bar = gridCreateRangeChart(sel, { type: 'bar', headers: { q1: 'Quarter 1', q2: 'Quarter 2' } });\nconst pie = gridCreateRangeChart(sel, { type: 'pie' });\nconst bad = gridCombineRanges([sel, { columns: ['other'], rows: [] }]);\n    const pairs: [string, string][] = [\n      ['Inferred category', gridInferCategoryColumn(sel) ?? ''],\n      ['Categories', bar.model?.categories.join(', ') ?? ''],\n      ['Series', bar.model?.series.map((s) => s.name + '=' + s.values.join('/')).join('; ') ?? ''],\n      ['Pie series / notice', String(pie.model?.series.length) + ' / ' + (pie.notice ?? '')],\n      ['Incompatible ranges', 'error' in bad ? bad.error : ''],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Range Charts from Cell Selection\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F18',
  title: 'Range Charts from Cell Selection',
  description:
    'A selection becomes a chart model with an inferred category column, header series names and a pie notice.',
  expectedBehavior:
    'Category is inferred, series use headers and the pie keeps the first series.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridInferCategoryColumn',
      description:
        'Category column: explicit, otherwise the first non-numeric column in the selection.',
    },
    {
      kind: 'Function',
      name: 'gridCreateRangeChart',
      description:
        'Builds a chart model from a cell selection; series names come from headers; pie uses the first series with a notice.',
    },
    {
      kind: 'Function',
      name: 'gridCombineRanges',
      description:
        'Multi-range selections combine when their shapes are compatible.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const sel = {
      columns: ['region', 'q1', 'q2'],
      rows: [
        { region: 'North', q1: 10, q2: 12 },
        { region: 'South', q1: 7, q2: 9 },
      ],
    };
    const bar = gridCreateRangeChart(sel, {
      type: 'bar',
      headers: { q1: 'Quarter 1', q2: 'Quarter 2' },
    });
    const pie = gridCreateRangeChart(sel, { type: 'pie' });
    const bad = gridCombineRanges([sel, { columns: ['other'], rows: [] }]);
    const pairs: [string, string][] = [
      ['Inferred category', gridInferCategoryColumn(sel) ?? ''],
      ['Categories', bar.model?.categories.join(', ') ?? ''],
      [
        'Series',
        bar.model?.series
          .map((s) => s.name + '=' + s.values.join('/'))
          .join('; ') ?? '',
      ],
      [
        'Pie series / notice',
        String(pie.model?.series.length) + ' / ' + (pie.notice ?? ''),
      ],
      ['Incompatible ranges', 'error' in bad ? bad.error : ''],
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
      label: 'Range Charts from Cell Selection',
    });
    void demo;
  },
} satisfies Example;
