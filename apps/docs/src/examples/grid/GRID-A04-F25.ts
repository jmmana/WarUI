import { mountGridDemo } from './_demo/index.js';
import { createOptimisticStore } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [];

const snippet =
  "import { defineWarGrid, createOptimisticStore } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { refuse: false };\nconst inputs: string[] = [];\nconst pairs = (): [string, string][] => (() => {const store = createOptimisticStore([{ id: '1', qty: 10 }, { id: '2', qty: 20 }], (r) => r.id);\n      const edit = store.apply('1', { qty: 99 });\n      const before = store.view().map((r) => r.qty).join(', ');\n      if (s.refuse) store.rollback(edit);\n      else store.confirm(edit);\n      return [['Edit applied locally (qty of row 1)', before], ['Server answer', s.refuse ? 'refused' : 'accepted'], ['Final quantities', store.view().map((r) => r.qty).join(', ')], ['Pending edits', String(store.pending.length)]];})();\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Optimistic edits and placeholder rows\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Step\", width: 260 },\n  { id: 'result', field: 'result', header: \"Value\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A04-F25',
  title: 'Optimistic edits and placeholder rows',
  description:
    'Edits show immediately and are settled when the server answers; refused edits roll back to the last confirmed value.',
  expectedBehavior:
    'The edited cell shows the new value at once; "Server refuses" brings back the old value.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createOptimisticStore',
      description: 'Confirmed rows plus pending edits.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { refuse: false };
    const pairs = (): [string, string][] =>
      (() => {
        const store = createOptimisticStore(
          [
            { id: '1', qty: 10 },
            { id: '2', qty: 20 },
          ],
          (r) => r.id,
        );
        const edit = store.apply('1', { qty: 99 });
        const before = store
          .view()
          .map((r) => r.qty)
          .join(', ');
        if (s.refuse) store.rollback(edit);
        else store.confirm(edit);
        return [
          ['Edit applied locally (qty of row 1)', before],
          ['Server answer', s.refuse ? 'refused' : 'accepted'],
          [
            'Final quantities',
            store
              .view()
              .map((r) => r.qty)
              .join(', '),
          ],
          ['Pending edits', String(store.pending.length)],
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
        { id: 'input', field: 'input', header: 'Step', width: 260 },
        { id: 'result', field: 'result', header: 'Value', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Optimistic edits and placeholder rows',
    });
    const update = () => demo.grid.setRows(rows());
    demo.toggle('Server refuses the edit', false, (checked) => {
      s.refuse = checked;
      update();
    });
  },
} satisfies Example;
