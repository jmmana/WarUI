import { mountGridDemo } from './_demo/index.js';
import { gridRegroupRow } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridRegroupRow } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = [{ id: 1, team: 'A' }, { id: 2, team: 'B' }, { id: 3, team: 'B' }];\nconst r = gridRegroupRow(rows, 0, { team: 'B' }, { levels: ['team'] });\n    const pairs: [string, string][] = [\n      ['Moved row team', String(r.rows[0]?.team)],\n      ['Cancelled', String(r.cancelled)],\n      ['Emptied groups', r.emptiedGroups.join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Drag rows between groups to regroup\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A16-F29',
  title: 'Drag rows between groups to regroup',
  description:
    "Moving a row copies the target group's field values and reports groups that became empty.",
  expectedBehavior:
    'Row 1 moves from team A to team B and group A becomes empty.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridRegroupRow',
      description:
        'Moves a row to a target group by copying the targets group field values for every level.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { id: 1, team: 'A' },
      { id: 2, team: 'B' },
      { id: 3, team: 'B' },
    ];
    const r = gridRegroupRow(rows, 0, { team: 'B' }, { levels: ['team'] });
    const pairs: [string, string][] = [
      ['Moved row team', String(r.rows[0]?.team)],
      ['Cancelled', String(r.cancelled)],
      ['Emptied groups', r.emptiedGroups.join(', ')],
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
      label: 'Drag rows between groups to regroup',
    });
    void demo;
  },
} satisfies Example;
