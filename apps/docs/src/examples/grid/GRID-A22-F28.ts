import { mountGridDemo } from './_demo/index.js';
import { createRowActionStrip } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createRowActionStrip } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\ninterface Row { id: string; locked?: boolean }\nconst log: string[] = [];\nconst strip = createRowActionStrip<Row>({\n  actions: ['edit', 'delete', { id: 'share', label: 'Share', disabled: (row) => !!row.locked }],\n  rowId: (row) => row.id,\n  isReadOnly: (row) => !!row.locked,\n  commands: {\n    edit: (row) => void log.push('edit ' + row.id),\n    delete: (row) => void log.push('delete ' + row.id),\n    addBelow: () => undefined,\n    pin: () => undefined,\n  },\n});\nstrip.hover({ id: 'r2' });\nstrip.click({ id: 'r2' }, 'edit');\nconst locked = { id: 'r3', locked: true };\nconst pairs: [string, string][] = [\n  ['Strip shown for', String(strip.rowId())],\n  ['Edit ran', log.join(', ')],\n  ['Delete on a read-only row', String(strip.click(locked, 'delete'))],\n  ['Share disabled when locked', String(strip.actionsFor(locked).find((a) => a.id === 'share')?.disabled)],\n  ['Strip near the bottom edge', strip.placement(580, 30, 600)],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Hover action strip for rows\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A22-F28',
  title: 'Hover action strip for rows',
  description:
    'A floating strip with edit, delete, add-below, pin and custom actions follows the hovered or focused row.',
  expectedBehavior:
    'Exactly one row shows the strip, built-in actions run the grid commands, and custom actions can be hidden or disabled per row.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createRowActionStrip',
      description: 'Creates the strip controller with rowActionClick.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    interface Row {
      id: string;
      locked?: boolean;
    }
    const log: string[] = [];
    const strip = createRowActionStrip<Row>({
      actions: [
        'edit',
        'delete',
        { id: 'share', label: 'Share', disabled: (row) => !!row.locked },
      ],
      rowId: (row) => row.id,
      isReadOnly: (row) => !!row.locked,
      commands: {
        edit: (row) => void log.push('edit ' + row.id),
        delete: (row) => void log.push('delete ' + row.id),
        addBelow: () => undefined,
        pin: () => undefined,
      },
    });
    strip.hover({ id: 'r2' });
    strip.click({ id: 'r2' }, 'edit');
    const locked = { id: 'r3', locked: true };
    const pairs: [string, string][] = [
      ['Strip shown for', String(strip.rowId())],
      ['Edit ran', log.join(', ')],
      ['Delete on a read-only row', String(strip.click(locked, 'delete'))],
      [
        'Share disabled when locked',
        String(
          strip.actionsFor(locked).find((a) => a.id === 'share')?.disabled,
        ),
      ],
      ['Strip near the bottom edge', strip.placement(580, 30, 600)],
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
      label: 'Hover action strip for rows',
    });
    void demo;
  },
} satisfies Example;
