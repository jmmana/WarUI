import { mountGridDemo } from './_demo/index.js';
import {
  matchGridChipFilter,
  matchGridThreshold,
  countGridChips,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, matchGridChipFilter, matchGridThreshold, countGridChips } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const statuses = ['open', 'closed', 'open', 'blocked'];\n    const pairs: [string, string][] = [\n      ['Chip counts', JSON.stringify(countGridChips(statuses))],\n      ['\"open\" with chips [closed]', String(matchGridChipFilter('open', ['closed']))],\n      ['5 >= 5', String(matchGridThreshold(5, 5))],\n      ['5 > 5', String(matchGridThreshold(5, 5, 'gt'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Status chips and thresholds\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F54',
  title: 'Status chips and thresholds',
  description:
    'Chips pick statuses and a threshold keeps values at or beyond a limit.',
  expectedBehavior: 'Counts feed the chips and operators decide the boundary.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'matchGridChipFilter',
      description:
        'Chip filter (multi-select statuses) and quantitative threshold filter.',
    },
    {
      kind: 'Function',
      name: 'matchGridThreshold',
      description: 'matchGridThreshold',
    },
    {
      kind: 'Function',
      name: 'countGridChips',
      description: 'Counts per chip over the rows, for chip badges.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const statuses = ['open', 'closed', 'open', 'blocked'];
    const pairs: [string, string][] = [
      ['Chip counts', JSON.stringify(countGridChips(statuses))],
      [
        '"open" with chips [closed]',
        String(matchGridChipFilter('open', ['closed'])),
      ],
      ['5 >= 5', String(matchGridThreshold(5, 5))],
      ['5 > 5', String(matchGridThreshold(5, 5, 'gt'))],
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
      label: 'Status chips and thresholds',
    });
    void demo;
  },
} satisfies Example;
