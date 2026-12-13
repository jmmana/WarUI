import { mountGridDemo } from './_demo/index.js';
import { runGridCodemod } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, runGridCodemod } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const src = 'grid.enableSorting = true; grid.enableSorting';\n    const dry = runGridCodemod(src, [{ from: 'enableSorting', to: 'sortable' }], { dryRun: true });\n    const real = runGridCodemod(src, [{ from: 'enableSorting', to: 'sortable' }]);\n    const pairs: [string, string][] = [\n      ['Dry run output', dry.output],\n      ['Report', dry.changes.map((c) => `${c.rule} x${c.count}`).join('; ')],\n      ['Applied output', real.output],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Codemod dry-run\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F08',
  title: 'Codemod dry-run',
  description:
    'Rename rules report changes without touching the source in dry-run mode.',
  expectedBehavior: 'Dry run reports counts and leaves the source intact.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'runGridCodemod',
      description:
        'Applies identifier rename rules; with dryRun the source is returned unchanged but the report is filled.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const src = 'grid.enableSorting = true; grid.enableSorting';
    const dry = runGridCodemod(
      src,
      [{ from: 'enableSorting', to: 'sortable' }],
      { dryRun: true },
    );
    const real = runGridCodemod(src, [
      { from: 'enableSorting', to: 'sortable' },
    ]);
    const pairs: [string, string][] = [
      ['Dry run output', dry.output],
      ['Report', dry.changes.map((c) => `${c.rule} x${c.count}`).join('; ')],
      ['Applied output', real.output],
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
      label: 'Codemod dry-run',
    });
    void demo;
  },
} satisfies Example;
