import { mountGridDemo } from './_demo/index.js';
import { partitionRanks, topNPerGroup } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, partitionRanks, topNPerGroup } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = [\n      { g: 'a', s: 90 },\n      { g: 'a', s: 80 },\n      { g: 'a', s: 80 },\n      { g: 'b', s: 70 },\n    ];\n    const o = { orderBy: 's', partitionBy: 'g', direction: 'desc' as const };\n    const rn = partitionRanks(rows, { ...o, fn: 'rowNumber' });\n    const rk = partitionRanks(rows, { ...o, fn: 'rank' });\n    const pairs: [string, string][] = [\n      ['Row number', rn.join(', ')],\n      ['Rank', rk.join(', ')],\n      ['Dense rank', partitionRanks(rows, { ...o, fn: 'denseRank' }).join(', ')],\n      ['Top 1 per group (row indexes)', topNPerGroup(rn, 1).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Row number within partition\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F34',
  title: 'Row number within partition',
  description:
    'Row number, rank and dense rank restart in each partition and differ only on ties.',
  expectedBehavior:
    'Ties share a rank and filtering rank 1 gives the top row per group.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'partitionRanks',
      description:
        'Row number, rank and dense rank within partitions in a chosen order.',
    },
    {
      kind: 'Function',
      name: 'topNPerGroup',
      description: 'Top-N per group using a rank column.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { g: 'a', s: 90 },
      { g: 'a', s: 80 },
      { g: 'a', s: 80 },
      { g: 'b', s: 70 },
    ];
    const o = { orderBy: 's', partitionBy: 'g', direction: 'desc' as const };
    const rn = partitionRanks(rows, { ...o, fn: 'rowNumber' });
    const rk = partitionRanks(rows, { ...o, fn: 'rank' });
    const pairs: [string, string][] = [
      ['Row number', rn.join(', ')],
      ['Rank', rk.join(', ')],
      [
        'Dense rank',
        partitionRanks(rows, { ...o, fn: 'denseRank' }).join(', '),
      ],
      ['Top 1 per group (row indexes)', topNPerGroup(rn, 1).join(', ')],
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
      label: 'Row number within partition',
    });
    void demo;
  },
} satisfies Example;
