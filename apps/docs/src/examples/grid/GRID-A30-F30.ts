import { mountGridDemo } from './_demo/index.js';
import { planGridUpgrade } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, planGridUpgrade } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const steps = [\n      { from: 1, to: 2, renames: { enableSorting: 'sortable' }, removed: ['legacyMode'] },\n      { from: 2, to: 3, renames: { sortable: 'sorting' }, removed: [] },\n    ];\n    const r = planGridUpgrade({ enableSorting: true, legacyMode: true }, steps, 1, 3);\n    const pairs: [string, string][] = [\n      ['Changed', r.changed.join('; ')],\n      ['Flagged for review', r.flagged.join(', ')],\n      ['Result', JSON.stringify(r.options)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Version upgrade codemods\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F30',
  title: 'Version upgrade codemods',
  description: 'Renames chain across majors and removed options are flagged.',
  expectedBehavior:
    'A two-major upgrade applies both renames and flags removals.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'planGridUpgrade',
      description:
        'Plans an upgrade across majors: applies renames in order and flags removed options for manual review.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const steps = [
      {
        from: 1,
        to: 2,
        renames: { enableSorting: 'sortable' },
        removed: ['legacyMode'],
      },
      { from: 2, to: 3, renames: { sortable: 'sorting' }, removed: [] },
    ];
    const r = planGridUpgrade(
      { enableSorting: true, legacyMode: true },
      steps,
      1,
      3,
    );
    const pairs: [string, string][] = [
      ['Changed', r.changed.join('; ')],
      ['Flagged for review', r.flagged.join(', ')],
      ['Result', JSON.stringify(r.options)],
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
      label: 'Version upgrade codemods',
    });
    void demo;
  },
} satisfies Example;
