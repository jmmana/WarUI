import { mountGridDemo } from './_demo/index.js';
import {
  createDatasetFingerprint,
  createMemoryHistoryStorage,
  saveHistory,
  restoreHistory,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createDatasetFingerprint, createMemoryHistoryStorage, saveHistory, restoreHistory } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: false };\nconst pairs = (): [string, string][] => {\nconst storage = createMemoryHistoryStorage();\nconst rows = ['r1', 'r2', 'r3'];\nsaveHistory(storage, 'grid-history', createDatasetFingerprint({ rowIds: rows, schemaVersion: 1 }), {\n  undo: [{ label: 'Paste 3 cells' }, { label: 'Clear 2 cells' }],\n  redo: [],\n});\nconst after = s.t ? rows.slice(0, 2) : rows;\nconst result = restoreHistory<{ label: string }>(storage, 'grid-history', createDatasetFingerprint({ rowIds: after, schemaVersion: 1 }));\nreturn [\n  ['Dataset after the reload', after.join(', ')],\n  ['Result', result.status],\n  [result.status === 'restored' ? 'Undo stack' : 'Reason', result.status === 'restored' ? result.undo.map((e) => e.label).join(', ') : result.reason],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Persist undo/redo history across reloads\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A15-F25',
  title: 'Persist undo/redo history across reloads',
  description:
    'Undo and redo stacks are saved to a storage adapter with a dataset fingerprint and restored after a reload. A fingerprint mismatch discards the history and says why.',
  expectedBehavior:
    'After a reload on the same dataset the history is back, and after a dataset change it is discarded with a reason.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createDatasetFingerprint',
      description: 'Fingerprint of row ids, schema version and optional hash.',
    },
    {
      kind: 'Function',
      name: 'saveHistory',
      description: 'Serialise stacks to storage.',
    },
    {
      kind: 'Function',
      name: 'restoreHistory',
      description: 'Restore stacks when the fingerprint matches.',
    },
    {
      kind: 'Function',
      name: 'createMemoryHistoryStorage',
      description: 'In-memory storage adapter.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: false };
    const pairs = (): [string, string][] => {
      const storage = createMemoryHistoryStorage();
      const rows = ['r1', 'r2', 'r3'];
      saveHistory(
        storage,
        'grid-history',
        createDatasetFingerprint({ rowIds: rows, schemaVersion: 1 }),
        {
          undo: [{ label: 'Paste 3 cells' }, { label: 'Clear 2 cells' }],
          redo: [],
        },
      );
      const after = s.t ? rows.slice(0, 2) : rows;
      const result = restoreHistory<{ label: string }>(
        storage,
        'grid-history',
        createDatasetFingerprint({ rowIds: after, schemaVersion: 1 }),
      );
      return [
        ['Dataset after the reload', after.join(', ')],
        ['Result', result.status],
        [
          result.status === 'restored' ? 'Undo stack' : 'Reason',
          result.status === 'restored'
            ? result.undo.map((e) => e.label).join(', ')
            : result.reason,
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
      label: 'Persist undo/redo history across reloads',
    });
    demo.toggle('Change the dataset before reload', false, (checked) => {
      s.t = checked;
      demo.grid.setRows(rows());
    });
    void demo;
  },
} satisfies Example;
