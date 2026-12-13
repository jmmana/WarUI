import { mountGridDemo } from './_demo/index.js';
import { memoryTrendSlope, leakVerdict } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, memoryTrendSlope, leakVerdict } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n\n    const pairs: [string, string][] = [\n      ['Growing 5 KB per cycle', leakVerdict([0, 5000, 10000, 15000], 'precise')],\n      ['Flat', leakVerdict([100, 90, 110, 100], 'approximate')],\n      ['API unavailable', leakVerdict([0, 5000, 10000], 'unavailable')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Memory footprint and leak check\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A28-F06',
  title: 'Memory footprint and leak check',
  description:
    'Retained memory across mount and teardown cycles is fitted with a linear trend to decide on a leak.',
  expectedBehavior:
    'Growing retention is a leak, flat retention is not and no verdict appears without memory APIs.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'memoryTrendSlope',
      description: 'Least-squares slope of values over cycle index.',
    },
    {
      kind: 'Function',
      name: 'leakVerdict',
      description:
        'Leak verdict from retained bytes per cycle; no verdict when memory APIs are unavailable.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pairs: [string, string][] = [
      [
        'Growing 5 KB per cycle',
        leakVerdict([0, 5000, 10000, 15000], 'precise'),
      ],
      ['Flat', leakVerdict([100, 90, 110, 100], 'approximate')],
      ['API unavailable', leakVerdict([0, 5000, 10000], 'unavailable')],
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
      label: 'Memory footprint and leak check',
    });
    void demo;
  },
} satisfies Example;
