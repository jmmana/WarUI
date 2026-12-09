import { mountGridDemo } from './_demo/index.js';
import { planRangeDeletion } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [];

const snippet =
  "import { defineWarGrid, planRangeDeletion } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { ro: true, req: true };\nconst inputs: string[] = [];\nconst pairs = (): [string, string][] => (() => {const rows = [{ name: 'Ada', age: 36, city: 'London' }, { name: 'Bob', age: 41, city: '' }, { name: 'Cy', age: 29, city: 'Paris' }];\n      const get = (r: string, c: string) => (rows[Number(r)] as Record<string, unknown>)[c];\n      const plan = planRangeDeletion({ rowIds: ['0', '1', '2'], columnIds: ['name', 'age', 'city'] }, get, { readOnlyColumns: s.ro ? ['age'] : [], requiredColumns: s.req ? ['name'] : [] });\n      return [...plan.changes.map((c): [string, string] => [rows[Number(c.rowId)]!.name + ' / ' + c.columnId, 'cleared (was ' + JSON.stringify(c.oldValue) + ')']), ...plan.skipped.map((c): [string, string] => [rows[Number(c.rowId)]!.name + ' / ' + c.columnId, 'skipped: ' + c.reason])];})();\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Range deletion\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Cell\", width: 260 },\n  { id: 'result', field: 'result', header: \"Outcome\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A12-F20',
  title: 'Range deletion',
  description:
    'Delete clears every editable cell of the range in one change set; read-only, required and already empty cells are skipped and reported.',
  expectedBehavior:
    'Applying the plan clears cells in one step, and Undo restores them together.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'planRangeDeletion',
      description: 'Plan the clearing of a range.',
    },
    {
      kind: 'Function',
      name: 'invertDeletion',
      description: 'Reverse a plan for undo.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { ro: true, req: true };
    const pairs = (): [string, string][] =>
      (() => {
        const rows = [
          { name: 'Ada', age: 36, city: 'London' },
          { name: 'Bob', age: 41, city: '' },
          { name: 'Cy', age: 29, city: 'Paris' },
        ];
        const get = (r: string, c: string) =>
          (rows[Number(r)] as Record<string, unknown>)[c];
        const plan = planRangeDeletion(
          { rowIds: ['0', '1', '2'], columnIds: ['name', 'age', 'city'] },
          get,
          {
            readOnlyColumns: s.ro ? ['age'] : [],
            requiredColumns: s.req ? ['name'] : [],
          },
        );
        return [
          ...plan.changes.map((c): [string, string] => [
            rows[Number(c.rowId)]!.name + ' / ' + c.columnId,
            'cleared (was ' + JSON.stringify(c.oldValue) + ')',
          ]),
          ...plan.skipped.map((c): [string, string] => [
            rows[Number(c.rowId)]!.name + ' / ' + c.columnId,
            'skipped: ' + c.reason,
          ]),
        ];
      })();
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        { id: 'input', field: 'input', header: 'Cell', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Range deletion',
    });
    const update = () => demo.grid.setRows(rows());
    demo.toggle('Age is read-only', true, (checked) => {
      s.ro = checked;
      update();
    });
    demo.toggle('Name is required', true, (checked) => {
      s.req = checked;
      update();
    });
  },
} satisfies Example;
