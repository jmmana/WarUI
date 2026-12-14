import { mountGridDemo } from './_demo/index.js';
import { createRangeHistory } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createRangeHistory } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst data: Record<string, unknown> = { r1: 'x', r2: 'y', r3: 'z' };\nconst history = createRangeHistory({\n  apply: (writes) => writes.forEach((w) => (data[w.rowId] = w.value)),\n});\nhistory.execute('Paste 3 cells', [\n  { rowId: 'r1', columnId: 'v', oldValue: 'x', newValue: '1' },\n  { rowId: 'r2', columnId: 'v', oldValue: 'y', newValue: '2' },\n  { rowId: 'r3', columnId: 'v', oldValue: 'z', newValue: '3' },\n]);\nconst after = Object.values(data).join(', ');\nif (s.t) history.undo();\nreturn [\n  ['Values after the paste', after],\n  ['Values now', Object.values(data).join(', ')],\n  ['Entries', history.getEntries().join(', ') || 'none'],\n  ['Can redo', String(history.canRedo())],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Atomic undo/redo of range operations\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A12-F21',
  title: 'Atomic undo/redo of range operations',
  description:
    'Every range operation is one labelled history entry. Undo and redo restore the whole operation and the selection that was active before it.',
  expectedBehavior:
    'Each operation adds one labelled entry, undo restores values and selection, and a new edit after an undo clears the redo branch.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createRangeHistory',
      description: 'History of labelled range operations over a value store.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const data: Record<string, unknown> = { r1: 'x', r2: 'y', r3: 'z' };
      const history = createRangeHistory({
        apply: (writes) => writes.forEach((w) => (data[w.rowId] = w.value)),
      });
      history.execute('Paste 3 cells', [
        { rowId: 'r1', columnId: 'v', oldValue: 'x', newValue: '1' },
        { rowId: 'r2', columnId: 'v', oldValue: 'y', newValue: '2' },
        { rowId: 'r3', columnId: 'v', oldValue: 'z', newValue: '3' },
      ]);
      const after = Object.values(data).join(', ');
      if (s.t) history.undo();
      return [
        ['Values after the paste', after],
        ['Values now', Object.values(data).join(', ')],
        ['Entries', history.getEntries().join(', ') || 'none'],
        ['Can redo', String(history.canRedo())],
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
      label: 'Atomic undo/redo of range operations',
    });
    demo.toggle('Undo the paste', true, (checked) => {
      s.t = checked;
      demo.grid.setRows(rows());
    });
    void demo;
  },
} satisfies Example;
