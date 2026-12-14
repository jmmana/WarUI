import { mountGridDemo } from './_demo/index.js';
import { createGridRangeFilter } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridRangeFilter } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const r = createGridRangeFilter([0, 1, 2, 3, 10], { bins: 5, step: 5 });\n    const pairs: [string, string][] = [\n      ['Bounds', r.bounds.join(' to ')],\n      ['Histogram', r.histogram.join(', ')],\n      ['Select 12 to -3', r.clamp(12, -3).join(' to ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Interactive numeric ranges\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F40',
  title: 'Interactive numeric ranges',
  description:
    'The range control derives bounds, a histogram and snapped selections.',
  expectedBehavior: 'Selections stay inside the bounds and snap to the step.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridRangeFilter',
      description:
        'Range filter model: bounds from data, step and histogram bins for the slider track.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const r = createGridRangeFilter([0, 1, 2, 3, 10], { bins: 5, step: 5 });
    const pairs: [string, string][] = [
      ['Bounds', r.bounds.join(' to ')],
      ['Histogram', r.histogram.join(', ')],
      ['Select 12 to -3', r.clamp(12, -3).join(' to ')],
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
      label: 'Interactive numeric ranges',
    });
    void demo;
  },
} satisfies Example;
