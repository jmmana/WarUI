import { mountGridDemo } from './_demo/index.js';
import {
  resolveGridCellActions,
  gridActionsExport,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, resolveGridCellActions, gridActionsExport } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const actions = [{ id: 'edit', label: 'Edit' }, { id: 'delete', label: 'Delete', visible: (r: Record<string, unknown>) => r.locked !== true }, { id: 'archive', label: 'Archive' }];\n    const open = resolveGridCellActions(actions, { locked: false }, 2);\n    const locked = resolveGridCellActions(actions, { locked: true }, 2);\n    const pairs: [string, string][] = [\n      ['Open row', `inline ${open.inline.join('/')}, overflow ${open.overflow.join('/') || 'none'}`],\n      ['Locked row', `inline ${locked.inline.join('/')}, overflow ${locked.overflow.join('/') || 'none'}`],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Inline cell actions\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F35',
  title: 'Inline cell actions',
  description:
    'Row actions show inline with an overflow menu and per-row visibility.',
  expectedBehavior: 'Locked rows hide delete and extra actions overflow.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'resolveGridCellActions',
      description:
        'Resolves inline row actions: visible ones inline up to maxInline, the rest in an overflow menu.',
    },
    {
      kind: 'Function',
      name: 'gridActionsExport',
      description:
        'Actions never export unless a column opts in with exportable.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const actions = [
      { id: 'edit', label: 'Edit' },
      {
        id: 'delete',
        label: 'Delete',
        visible: (r: Record<string, unknown>) => r.locked !== true,
      },
      { id: 'archive', label: 'Archive' },
    ];
    const open = resolveGridCellActions(actions, { locked: false }, 2);
    const locked = resolveGridCellActions(actions, { locked: true }, 2);
    const pairs: [string, string][] = [
      [
        'Open row',
        `inline ${open.inline.join('/')}, overflow ${open.overflow.join('/') || 'none'}`,
      ],
      [
        'Locked row',
        `inline ${locked.inline.join('/')}, overflow ${locked.overflow.join('/') || 'none'}`,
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
      label: 'Inline cell actions',
    });
    void demo;
  },
} satisfies Example;
