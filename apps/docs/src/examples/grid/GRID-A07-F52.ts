import { mountGridDemo } from './_demo/index.js';
import { getGridProgress, getGridMiniBars } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, getGridProgress, getGridMiniBars } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n\n    const pairs: [string, string][] = [\n      ['Progress 150 in 0-100', `${getGridProgress(150).percent}%`],\n      ['Progress 5 in 10-20', `${getGridProgress(5, [10, 20]).percent}%`],\n      ['Mini bars', getGridMiniBars([1, 2, 4]).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Badges and progress graphics\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F52',
  title: 'Badges and progress graphics',
  description:
    'Progress and mini bar series compute geometry from values and domains.',
  expectedBehavior: 'Values clamp to the domain and bars scale to the maximum.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'getGridProgress',
      description: 'Progress fill geometry for a value inside a domain.',
    },
    {
      kind: 'Function',
      name: 'getGridMiniBars',
      description: 'Mini bar series: heights as a ratio of the series maximum.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pairs: [string, string][] = [
      ['Progress 150 in 0-100', `${getGridProgress(150).percent}%`],
      ['Progress 5 in 10-20', `${getGridProgress(5, [10, 20]).percent}%`],
      ['Mini bars', getGridMiniBars([1, 2, 4]).join(', ')],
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
      label: 'Badges and progress graphics',
    });
    void demo;
  },
} satisfies Example;
