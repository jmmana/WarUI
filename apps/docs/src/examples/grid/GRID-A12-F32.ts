import { mountGridDemo } from './_demo/index.js';
import {
  copyRecords,
  pasteRecords,
  finishRecordCut,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, copyRecords, pasteRecords, finishRecordCut } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst rows = [{ id: '1', name: 'Ada' }, { id: '2', name: 'Bob' }, { id: '3', name: 'Cy' }];\nconst getId = (r: { id: string }) => r.id;\nconst payload = copyRecords(rows, ['2'], getId, true);\nlet next = 100;\nconst pasted = pasteRecords(payload, (r, id) => ({ ...r, id }), () => String(next++));\nconst left = finishRecordCut(rows, payload, getId, s.t);\nreturn [\n  ['Pasted records', pasted.map((r) => r.name + ' (id ' + r.id + ')').join(', ')],\n  ['Source rows after the cut', left.map((r) => r.name).join(', ')],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Whole-row record clipboard\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A12-F32',
  title: 'Whole-row record clipboard',
  description:
    'Rows are copied or cut as logical records and pasted as new records with regenerated ids. A cut removes its source only when the transaction commits.',
  expectedBehavior:
    'Pasted rows get new ids, and the source rows of a cut stay until the paste commits.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'copyRecords',
      description: 'Snapshot rows as records.',
    },
    {
      kind: 'Function',
      name: 'pasteRecords',
      description: 'New rows with regenerated ids.',
    },
    {
      kind: 'Function',
      name: 'finishRecordCut',
      description: 'Remove cut source rows only after a committed transaction.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const rows = [
        { id: '1', name: 'Ada' },
        { id: '2', name: 'Bob' },
        { id: '3', name: 'Cy' },
      ];
      const getId = (r: { id: string }) => r.id;
      const payload = copyRecords(rows, ['2'], getId, true);
      let next = 100;
      const pasted = pasteRecords(
        payload,
        (r, id) => ({ ...r, id }),
        () => String(next++),
      );
      const left = finishRecordCut(rows, payload, getId, s.t);
      return [
        [
          'Pasted records',
          pasted.map((r) => r.name + ' (id ' + r.id + ')').join(', '),
        ],
        ['Source rows after the cut', left.map((r) => r.name).join(', ')],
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
      label: 'Whole-row record clipboard',
    });
    demo.toggle('Paste commits', true, (checked) => {
      s.t = checked;
      demo.grid.setRows(rows());
    });
    void demo;
  },
} satisfies Example;
