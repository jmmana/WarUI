import { mountGridDemo } from './_demo/index.js';
import {
  gridMeasuresOnRows,
  gridValuesPositionState,
  gridMeasureRowLabels,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridMeasuresOnRows, gridValuesPositionState, gridMeasureRowLabels } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = [{ region: 'North', sales: 10, cost: 4 }, { region: 'North', sales: 5, cost: 1 }, { region: 'South', sales: 7, cost: 2 }];\nconst measures = [{ field: 'sales', label: 'Sales' }, { field: 'cost', label: 'Cost' }];\nconst out = gridMeasuresOnRows(rows, 'region', measures);\n    const pairs: [string, string][] = [\n      ['Rows', out.map((r) => r.group + '/' + r.measure + '=' + r.value).join(', ')],\n      ['Export labels', gridMeasureRowLabels(out).slice(0, 3).join(' | ')],\n      ['Saved state', gridValuesPositionState('rows', 1)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Pivot measures placed on rows\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F39',
  title: 'Pivot measures placed on rows',
  description:
    'Measures can be placed on rows so each group shows one row per measure with correct totals.',
  expectedBehavior:
    'Each region has a Sales row and a Cost row and the totals add up per measure.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridMeasuresOnRows',
      description:
        'Measures on rows: each group shows one row per measure; subtotals and totals stay correct for every measure.',
    },
    {
      kind: 'Function',
      name: 'gridValuesPositionState',
      description: 'Saved state follows the chosen position.',
    },
    {
      kind: 'Function',
      name: 'gridMeasureRowLabels',
      description:
        "Export rows follow the position: label cells are 'group - measure'.",
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { region: 'North', sales: 10, cost: 4 },
      { region: 'North', sales: 5, cost: 1 },
      { region: 'South', sales: 7, cost: 2 },
    ];
    const measures = [
      { field: 'sales', label: 'Sales' },
      { field: 'cost', label: 'Cost' },
    ];
    const out = gridMeasuresOnRows(rows, 'region', measures);
    const pairs: [string, string][] = [
      [
        'Rows',
        out.map((r) => r.group + '/' + r.measure + '=' + r.value).join(', '),
      ],
      ['Export labels', gridMeasureRowLabels(out).slice(0, 3).join(' | ')],
      ['Saved state', gridValuesPositionState('rows', 1)],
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
      label: 'Pivot measures placed on rows',
    });
    void demo;
  },
} satisfies Example;
