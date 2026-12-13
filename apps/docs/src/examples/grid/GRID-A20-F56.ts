import { mountGridDemo } from './_demo/index.js';
import { GridDroppedFeaturesReport } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridDroppedFeaturesReport } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const warned: string[] = [];\n    const report = new GridDroppedFeaturesReport('csv', new Set(['values']), (m) => warned.push(m));\n    report.check(['values', 'charts', 'macros']);\n    report.check(['charts']);\n    const result = report.result();\n    const pairs: [string, string][] = [\n      ['Export ok', String(result.ok)],\n      ['Dropped', result.dropped.map((d) => d.feature).join(', ')],\n      ['Console warnings', String(warned.length)],\n    ];\nconst grid = document.createElement('war-grid');\ngrid.label = \"Dropped-features report for import and export\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A20-F56',
  title: 'Dropped-features report for import and export',
  description:
    'Each import or export reports which file features could not be carried.',
  expectedBehavior:
    'Warnings fire once per feature and the result lists what was dropped.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Class',
      name: 'GridDroppedFeaturesReport',
      description: 'Collects features an import or export cannot carry.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const warned: string[] = [];
    const report = new GridDroppedFeaturesReport(
      'csv',
      new Set(['values']),
      (m) => warned.push(m),
    );
    report.check(['values', 'charts', 'macros']);
    report.check(['charts']);
    const result = report.result();
    const pairs: [string, string][] = [
      ['Export ok', String(result.ok)],
      ['Dropped', result.dropped.map((d) => d.feature).join(', ')],
      ['Console warnings', String(warned.length)],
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
      label: 'Dropped-features report for import and export',
    });
    void demo;
  },
} satisfies Example;
