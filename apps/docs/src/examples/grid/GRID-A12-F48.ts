import { mountGridDemo } from './_demo/index.js';
import {
  insertColumns,
  deleteColumns,
  shiftColumnReferences,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, insertColumns, deleteColumns, shiftColumnReferences } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst cols = [{ id: 'name' }, { id: 'price' }, { id: 'qty' }];\nconst inserted = insertColumns(cols, 1, 1, { defaultType: 'number' });\nconst deleted = deleteColumns(cols, ['name', 'qty'], { protectedIds: ['name'] });\nreturn [\n  ['Insert before price', inserted.columns.map((c) => c.id).join(', ')],\n  ['New column type', inserted.columns[1]!.type ?? 'text'],\n  ['Delete name (protected) and qty', deleted.columns.map((c) => c.id).join(', ') + ' (kept: ' + deleted.protected.join(', ') + ')'],\n  ['=SUM(B2:C2) after the insert', shiftColumnReferences('=SUM(B2:C2)', { kind: 'insert', index: 1, count: 1 })],\n  ['=A1+B1 after deleting B', shiftColumnReferences('=A1+B1', { kind: 'delete', index: 1, count: 1 })],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"User insert and delete of columns\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A12-F48',
  title: 'User insert and delete of columns',
  description:
    'Insert or delete whole columns with generated ids, protected columns, a cancellable veto and A1 formula references that follow the shift.',
  expectedBehavior:
    'Inserted columns get new ids and a default type, protected columns survive a delete, and references after the change point at the same data.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'insertColumns',
      description: 'Insert columns before or after an index.',
    },
    {
      kind: 'Function',
      name: 'deleteColumns',
      description: 'Delete columns with protection and veto.',
    },
    {
      kind: 'Function',
      name: 'shiftColumnReferences',
      description: 'Adjust A1 references in a formula.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const cols = [{ id: 'name' }, { id: 'price' }, { id: 'qty' }];
      const inserted = insertColumns(cols, 1, 1, { defaultType: 'number' });
      const deleted = deleteColumns(cols, ['name', 'qty'], {
        protectedIds: ['name'],
      });
      return [
        ['Insert before price', inserted.columns.map((c) => c.id).join(', ')],
        ['New column type', inserted.columns[1]!.type ?? 'text'],
        [
          'Delete name (protected) and qty',
          deleted.columns.map((c) => c.id).join(', ') +
            ' (kept: ' +
            deleted.protected.join(', ') +
            ')',
        ],
        [
          '=SUM(B2:C2) after the insert',
          shiftColumnReferences('=SUM(B2:C2)', {
            kind: 'insert',
            index: 1,
            count: 1,
          }),
        ],
        [
          '=A1+B1 after deleting B',
          shiftColumnReferences('=A1+B1', {
            kind: 'delete',
            index: 1,
            count: 1,
          }),
        ],
      ];
    };
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'User insert and delete of columns',
    });
    void demo;
  },
} satisfies Example;
