import { mountGridDemo } from './_demo/index.js';
import { planBulkEdit } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, planBulkEdit } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: false };\nconst pairs = (): [string, string][] => {\nconst data: Record<string, number> = { Ada: 36, Bob: 41, Cy: 29 };\nconst plan = planBulkEdit({\n  rowIds: Object.keys(data),\n  columnIds: ['age'],\n  raw: '40',\n  getValue: (r) => data[r],\n  parse: (_c, raw) => (Number(raw) > 40 ? { ok: false, error: 'over the limit of 40' } : { ok: true, value: Number(raw) }),\n  isEditable: (r) => r !== 'Cy',\n  policy: s.t ? 'all-or-nothing' : 'valid-only',\n});\nreturn [\n  ['Changed', plan.changes.map((c) => c.rowId + ' ' + c.oldValue + ' to ' + c.newValue).join(', ') || 'nothing'],\n  ['Skipped (locked)', plan.skipped.map((c) => c.rowId).join(', ') || 'none'],\n  ['Committed', String(plan.committed)],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"One-value edit across a range\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A12-F30',
  title: 'One-value edit across a range',
  description:
    'A bulk edit parses and validates the entered value for every eligible selected cell and commits by an explicit transaction policy.',
  expectedBehavior:
    'Ctrl/Cmd+Enter commits the valid cells, or nothing when the all-or-nothing policy is on and any cell is invalid.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'planBulkEdit',
      description: 'Parse, validate and plan one value across a range.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: false };
    const pairs = (): [string, string][] => {
      const data: Record<string, number> = { Ada: 36, Bob: 41, Cy: 29 };
      const plan = planBulkEdit({
        rowIds: Object.keys(data),
        columnIds: ['age'],
        raw: '40',
        getValue: (r) => data[r],
        parse: (_c, raw) =>
          Number(raw) > 40
            ? { ok: false, error: 'over the limit of 40' }
            : { ok: true, value: Number(raw) },
        isEditable: (r) => r !== 'Cy',
        policy: s.t ? 'all-or-nothing' : 'valid-only',
      });
      return [
        [
          'Changed',
          plan.changes
            .map((c) => c.rowId + ' ' + c.oldValue + ' to ' + c.newValue)
            .join(', ') || 'nothing',
        ],
        [
          'Skipped (locked)',
          plan.skipped.map((c) => c.rowId).join(', ') || 'none',
        ],
        ['Committed', String(plan.committed)],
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
      label: 'One-value edit across a range',
    });
    demo.toggle('All or nothing', false, (checked) => {
      s.t = checked;
      demo.grid.setRows(rows());
    });
    void demo;
  },
} satisfies Example;
