import { mountGridDemo } from './_demo/index.js';
import { gridRollupRows, gridSwitchRollup } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridRollupRows, gridSwitchRollup } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = [\n  { kind: 'group' as const, label: 'Team A', level: 0 },\n  { kind: 'leaf' as const, label: 'Ana', level: 1 },\n  { kind: 'leaf' as const, label: 'Beto', level: 1 },\n  { kind: 'total' as const, label: 'Total', level: 0 },\n];\n    const pairs: [string, string][] = (['full', 'leaves', 'total'] as const).map((m) => [m, gridRollupRows(rows, m).map((r) => r.label).join(', ')]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Rollup modes: full, leaves only, total only\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A16-F47',
  title: 'Rollup modes: full, leaves only, total only',
  description:
    'The grouped grid can show full groups, leaves only or the grand total only while keeping state.',
  expectedBehavior: 'Each mode lists exactly the documented rows.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridRollupRows',
      description:
        'Rows shown for each rollup mode: full = groups + leaves + total, leaves = leaves + total, total = grand total only.',
    },
    {
      kind: 'Function',
      name: 'gridSwitchRollup',
      description:
        'Switching modes changes only the mode; filters, sorts and expansion state are kept.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { kind: 'group' as const, label: 'Team A', level: 0 },
      { kind: 'leaf' as const, label: 'Ana', level: 1 },
      { kind: 'leaf' as const, label: 'Beto', level: 1 },
      { kind: 'total' as const, label: 'Total', level: 0 },
    ];
    const pairs: [string, string][] = (
      ['full', 'leaves', 'total'] as const
    ).map((m) => [
      m,
      gridRollupRows(rows, m)
        .map((r) => r.label)
        .join(', '),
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
      label: 'Rollup modes: full, leaves only, total only',
    });
    void demo;
  },
} satisfies Example;
