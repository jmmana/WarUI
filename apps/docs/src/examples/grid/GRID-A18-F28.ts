import { mountGridDemo } from './_demo/index.js';
import {
  gridExportChartSvg,
  gridChartExportSize,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridExportChartSvg, gridChartExportSize } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst model = { version: 1 as const, type: 'bar', categories: ['Q1', 'Q2', 'Q3'], series: [{ name: 'Sales', values: [3, 6, 4] }], axisTitles: {} };\nconst svg = gridExportChartSvg(model, { format: 'svg', width: 240, height: 120, background: 'var(--war-color-surface)' });\n    const pairs: [string, string][] = [\n      ['Size', JSON.stringify(gridChartExportSize(svg))],\n      ['Bars drawn', String((svg.match(/<rect x/g) ?? []).length)],\n      ['Has background', String(svg.includes('var(--war-color-surface)'))],\n      ['SVG start', svg.slice(0, 60)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Chart image export\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F28',
  title: 'Chart image export',
  description:
    'A chart model renders to an SVG image client-side with the requested size and background.',
  expectedBehavior:
    'The export has the requested size, one bar per point and needs no server.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridExportChartSvg',
      description:
        'Client-side SVG rendering of a chart model; size and background options are applied. No server involved.',
    },
    {
      kind: 'Function',
      name: 'gridChartExportSize',
      description: 'gridChartExportSize',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const model = {
      version: 1 as const,
      type: 'bar',
      categories: ['Q1', 'Q2', 'Q3'],
      series: [{ name: 'Sales', values: [3, 6, 4] }],
      axisTitles: {},
    };
    const svg = gridExportChartSvg(model, {
      format: 'svg',
      width: 240,
      height: 120,
      background: 'var(--war-color-surface)',
    });
    const pairs: [string, string][] = [
      ['Size', JSON.stringify(gridChartExportSize(svg))],
      ['Bars drawn', String((svg.match(/<rect x/g) ?? []).length)],
      ['Has background', String(svg.includes('var(--war-color-surface)'))],
      ['SVG start', svg.slice(0, 60)],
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
      label: 'Chart image export',
    });
    void demo;
  },
} satisfies Example;
