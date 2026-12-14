import { mountGridDemo } from './_demo/index.js';
import {
  createHistoryTransactions,
  createRangeHistory,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createHistoryTransactions, createRangeHistory } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: false };\nconst pairs = (): [string, string][] => {\nconst data: Record<string, number> = { a: 100, b: 200, c: 300 };\nconst history = createRangeHistory({\n  apply: (writes) => writes.forEach((w) => (data[w.rowId] = w.value as number)),\n});\nconst tx = createHistoryTransactions(history);\ntx.beginTransaction('Apply 10% discount');\nfor (const id of Object.keys(data)) {\n  tx.applyEdits('discount', [{ rowId: id, columnId: 'price', oldValue: data[id], newValue: data[id]! * 0.9 }]);\n}\nif (s.t) tx.rollbackTransaction();\nelse tx.commitTransaction();\nreturn [\n  ['Prices', Object.values(data).join(', ')],\n  ['History entries', history.getEntries().join(', ') || 'none'],\n  ['Outcome', s.t ? 'rolled back, nothing changed' : 'committed as one entry'],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Transactions and history API\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A12-F22',
  title: 'Transactions and history API',
  description:
    'Several programmatic edits become one undo entry. A transaction can roll back with no partial changes, and non-undoable edits stay out of the history.',
  expectedBehavior:
    'The discount creates one entry, a failing edit rolls everything back, and non-undoable edits do not appear in the history.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createHistoryTransactions',
      description:
        'beginTransaction, commitTransaction, rollbackTransaction and applyEdits over a range history.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: false };
    const pairs = (): [string, string][] => {
      const data: Record<string, number> = { a: 100, b: 200, c: 300 };
      const history = createRangeHistory({
        apply: (writes) =>
          writes.forEach((w) => (data[w.rowId] = w.value as number)),
      });
      const tx = createHistoryTransactions(history);
      tx.beginTransaction('Apply 10% discount');
      for (const id of Object.keys(data)) {
        tx.applyEdits('discount', [
          {
            rowId: id,
            columnId: 'price',
            oldValue: data[id],
            newValue: data[id]! * 0.9,
          },
        ]);
      }
      if (s.t) tx.rollbackTransaction();
      else tx.commitTransaction();
      return [
        ['Prices', Object.values(data).join(', ')],
        ['History entries', history.getEntries().join(', ') || 'none'],
        [
          'Outcome',
          s.t ? 'rolled back, nothing changed' : 'committed as one entry',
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
      label: 'Transactions and history API',
    });
    demo.toggle('Simulate a failing edit', false, (checked) => {
      s.t = checked;
      demo.grid.setRows(rows());
    });
    void demo;
  },
} satisfies Example;
