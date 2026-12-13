import { mountGridDemo } from './_demo/index.js';
import { gridPredefinedGroups } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridPredefinedGroups } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = [{ s: 'done', v: 5 }, { s: 'new', v: 1 }, { s: 'weird', v: 9 }];\nconst groups = gridPredefinedGroups(rows, 's', 'v', { groupValues: ['new', 'doing', 'done'], otherGroupLabel: 'Other values' });\n    const pairs: [string, string][] = groups.map((g) => [g.key, 'count ' + g.count + ', sum ' + (g.sum === null ? '(blank)' : String(g.sum))]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Predefined group values including empty groups\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A16-F48',
  title: 'Predefined group values including empty groups',
  description:
    'Groups follow a predefined order, empty groups render with blank aggregates and unlisted values go to an other group.',
  expectedBehavior: 'The doing group is shown empty and weird lands in Other.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridPredefinedGroups',
      description:
        'Groups follow the predefined order; empty groups stay with zero/blank aggregates; unlisted values go to the other group.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { s: 'done', v: 5 },
      { s: 'new', v: 1 },
      { s: 'weird', v: 9 },
    ];
    const groups = gridPredefinedGroups(rows, 's', 'v', {
      groupValues: ['new', 'doing', 'done'],
      otherGroupLabel: 'Other values',
    });
    const pairs: [string, string][] = groups.map((g) => [
      g.key,
      'count ' +
        g.count +
        ', sum ' +
        (g.sum === null ? '(blank)' : String(g.sum)),
    ]);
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
      label: 'Predefined group values including empty groups',
    });
    void demo;
  },
} satisfies Example;
