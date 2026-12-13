import { mountGridDemo } from './_demo/index.js';
import { gridGetChartModels, gridRestoreCharts } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridGetChartModels, gridRestoreCharts } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst chart = { id: 'sales-by-region', model: { version: 1 as const, type: 'bar', categories: ['North', 'South'], series: [{ name: 'Sales', values: [7, 3] }], axisTitles: { y: 'USD' } }, columns: ['region', 'sales'] };\nconst json = gridGetChartModels([chart]);\nconst same = gridRestoreCharts(json, ['region', 'sales']);\nconst missing = gridRestoreCharts(json, ['region']);\n    const pairs: [string, string][] = [\n      ['Saved JSON size', String(json.length) + ' chars'],\n      ['Restored matches saved', String(JSON.stringify(same.charts[0]) === JSON.stringify(chart))],\n      ['Warning for missing column', missing.warnings.join('; ')],\n      ['Columns kept', missing.charts[0]?.columns.join(', ') ?? ''],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Save and restore chart models\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F27',
  title: 'Save and restore chart models',
  description:
    'Chart models serialize to JSON and restore with a warning instead of a crash when columns are missing.',
  expectedBehavior:
    'Restored charts match the saved model and a dropped column only warns.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridGetChartModels',
      description: 'Models are JSON serialisable.',
    },
    {
      kind: 'Function',
      name: 'gridRestoreCharts',
      description:
        'Restores charts; missing columns produce a warning instead of a crash.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const chart = {
      id: 'sales-by-region',
      model: {
        version: 1 as const,
        type: 'bar',
        categories: ['North', 'South'],
        series: [{ name: 'Sales', values: [7, 3] }],
        axisTitles: { y: 'USD' },
      },
      columns: ['region', 'sales'],
    };
    const json = gridGetChartModels([chart]);
    const same = gridRestoreCharts(json, ['region', 'sales']);
    const missing = gridRestoreCharts(json, ['region']);
    const pairs: [string, string][] = [
      ['Saved JSON size', String(json.length) + ' chars'],
      [
        'Restored matches saved',
        String(JSON.stringify(same.charts[0]) === JSON.stringify(chart)),
      ],
      ['Warning for missing column', missing.warnings.join('; ')],
      ['Columns kept', missing.charts[0]?.columns.join(', ') ?? ''],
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
      label: 'Save and restore chart models',
    });
    void demo;
  },
} satisfies Example;
