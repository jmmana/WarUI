import { mountGridDemo } from './_demo/index.js';
import { GridPivotColumnGroups } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridPivotColumnGroups } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst groups = [{ path: ['2024'], leaves: ['Q1', 'Q2'] }, { path: ['2025'], leaves: ['Q1'] }];\nconst g = new GridPivotColumnGroups(groups, true);\nconst before = g.visibleColumns().join(' | ');\ng.setExpanded(['2024'], false);\nconst after = g.visibleColumns().join(' | ');\ng.recompute([{ path: ['2024'], leaves: ['Q1', 'Q2', 'Q3'] }, { path: ['2025'], leaves: ['Q1'] }]);\nconst noSub = new GridPivotColumnGroups(groups, false);\n    const pairs: [string, string][] = [\n      ['Expanded', before],\n      ['2024 collapsed', after],\n      ['Toggle event', JSON.stringify(g.toggleEvents[0])],\n      ['After recompute (2024 still collapsed)', String(!g.isExpanded(['2024']))],\n      ['Chevron without subtotals', String(noSub.chevronVisible())],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Expandable Pivot Column Groups\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F07',
  title: 'Expandable Pivot Column Groups',
  description:
    'Column groups collapse to their subtotal column, keep state across recompute and need subtotals for the chevron.',
  expectedBehavior:
    'Collapsing 2024 shows only its subtotal and the toggle reports the key path.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridPivotColumnGroups',
      description: 'GridPivotColumnGroups',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const groups = [
      { path: ['2024'], leaves: ['Q1', 'Q2'] },
      { path: ['2025'], leaves: ['Q1'] },
    ];
    const g = new GridPivotColumnGroups(groups, true);
    const before = g.visibleColumns().join(' | ');
    g.setExpanded(['2024'], false);
    const after = g.visibleColumns().join(' | ');
    g.recompute([
      { path: ['2024'], leaves: ['Q1', 'Q2', 'Q3'] },
      { path: ['2025'], leaves: ['Q1'] },
    ]);
    const noSub = new GridPivotColumnGroups(groups, false);
    const pairs: [string, string][] = [
      ['Expanded', before],
      ['2024 collapsed', after],
      ['Toggle event', JSON.stringify(g.toggleEvents[0])],
      [
        'After recompute (2024 still collapsed)',
        String(!g.isExpanded(['2024'])),
      ],
      ['Chevron without subtotals', String(noSub.chevronVisible())],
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
      label: 'Expandable Pivot Column Groups',
    });
    void demo;
  },
} satisfies Example;
