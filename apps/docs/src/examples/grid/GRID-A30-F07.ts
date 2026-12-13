import { mountGridDemo } from './_demo/index.js';
import { migrateFromUiGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, migrateFromUiGrid } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const r = migrateFromUiGrid({ data: [], enableSorting: true, onRegisterApi: () => 0 });\n    const pairs: [string, string][] = [\n      ['Mapped', r.mapped.join('; ')],\n      ['Unsupported', r.unsupported.join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Migrating from UI-Grid\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F07',
  title: 'Migrating from UI-Grid',
  description: 'UI-Grid gridOptions convert to WarGrid options with a report.',
  expectedBehavior: 'Known options map across and the rest are reported.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'migrateFromUiGrid',
      description:
        'Converts UI-Grid gridOptions to WarGrid options with a report of unsupported keys.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const r = migrateFromUiGrid({
      data: [],
      enableSorting: true,
      onRegisterApi: () => 0,
    });
    const pairs: [string, string][] = [
      ['Mapped', r.mapped.join('; ')],
      ['Unsupported', r.unsupported.join(', ')],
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
      label: 'Migrating from UI-Grid',
    });
    void demo;
  },
} satisfies Example;
