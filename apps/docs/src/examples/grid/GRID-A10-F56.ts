import { mountGridDemo } from './_demo/index.js';
import { createGridRefilter } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridRefilter } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    let refreshes = 0;\n    const manual = createGridRefilter(['status'], 'manual', () => refreshes++);\n    manual.onCellEdited('note');\n    const afterNote = manual.filterDirty;\n    manual.onCellEdited('status');\n    const afterStatus = manual.filterDirty;\n    manual.refreshFilters();\n    const pairs: [string, string][] = [\n      ['Edit unrelated column', `dirty ${String(afterNote)}`],\n      ['Edit filtered column', `dirty ${String(afterStatus)}`],\n      ['After refresh', `dirty ${String(manual.filterDirty)}, refreshes ${refreshes}`],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Controlled refiltering after edits\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F56',
  title: 'Controlled refiltering after edits',
  description:
    'Edits refilter at once or mark the filter dirty until refreshed.',
  expectedBehavior: 'Only columns used by the filter matter.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridRefilter',
      description:
        'Controlled refiltering: edits mark the filter dirty only when the edited column affects it; refresh applies it.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let refreshes = 0;
    const manual = createGridRefilter(['status'], 'manual', () => refreshes++);
    manual.onCellEdited('note');
    const afterNote = manual.filterDirty;
    manual.onCellEdited('status');
    const afterStatus = manual.filterDirty;
    manual.refreshFilters();
    const pairs: [string, string][] = [
      ['Edit unrelated column', `dirty ${String(afterNote)}`],
      ['Edit filtered column', `dirty ${String(afterStatus)}`],
      [
        'After refresh',
        `dirty ${String(manual.filterDirty)}, refreshes ${refreshes}`,
      ],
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
      label: 'Controlled refiltering after edits',
    });
    void demo;
  },
} satisfies Example;
