import { mountGridDemo } from './_demo/index.js';
import {
  getGridStatThreshold,
  matchGridStatPreset,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, getGridStatThreshold, matchGridStatPreset } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const values = [10, 11, 10, 12, 11, 10, 11, 90];\n    const t = getGridStatThreshold(values, 'outliers');\n    const pairs: [string, string][] = [\n      ['Above average from', String(getGridStatThreshold(values, 'aboveAverage').min?.toFixed(2))],\n      ['Outliers', values.filter((x) => matchGridStatPreset(x, t, 'outliers')).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Statistical filter presets\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F62',
  title: 'Statistical filter presets',
  description:
    'Presets derive thresholds from the data: average, quartiles and outliers.',
  expectedBehavior: 'The outlier preset isolates the extreme value.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'getGridStatThreshold',
      description:
        'Statistical thresholds over a numeric column; the scope decides which rows feed the statistics.',
    },
    {
      kind: 'Function',
      name: 'matchGridStatPreset',
      description: 'matchGridStatPreset',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const values = [10, 11, 10, 12, 11, 10, 11, 90];
    const t = getGridStatThreshold(values, 'outliers');
    const pairs: [string, string][] = [
      [
        'Above average from',
        String(getGridStatThreshold(values, 'aboveAverage').min?.toFixed(2)),
      ],
      [
        'Outliers',
        values.filter((x) => matchGridStatPreset(x, t, 'outliers')).join(', '),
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
      label: 'Statistical filter presets',
    });
    void demo;
  },
} satisfies Example;
