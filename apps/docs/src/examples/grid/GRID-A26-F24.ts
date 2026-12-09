import { mountGridDemo } from './_demo/index.js';
import { createOfflineQueue } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [];

const snippet =
  "import { defineWarGrid, createOfflineQueue } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { online: false };\nconst inputs: string[] = [];\nconst pairs = (): [string, string][] => (() => {const sent: string[] = [];\n      const queue = createOfflineQueue({\n        send: (edit) => (s.online ? (sent.push(edit.rowId), Promise.resolve()) : Promise.reject(new Error('offline'))),\n      });\n      for (const row of ['row-1', 'row-2', 'row-3']) queue.enqueue(row, { qty: 1 });\n      void queue.flush();\n      return [['Connection', s.online ? 'online' : 'offline'], ['Queued edits waiting', String(queue.items.length)], ['Order', queue.items.map((e) => e.rowId).join(' > ') || 'sent: ' + sent.join(' > ')]];})();\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Offline Edit Queue and Recovery\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Measure\", width: 260 },\n  { id: 'result', field: 'result', header: \"Value\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A26-F24',
  title: 'Offline Edit Queue and Recovery',
  description:
    'Edits made offline are queued in order, kept across reloads, and sent when the connection returns; permanent rejections are dropped and reported.',
  expectedBehavior:
    'Going offline queues edits; coming back online sends them in order and shows what was sent or dropped.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createOfflineQueue',
      description: 'Ordered, persistent edit queue.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { online: false };
    const pairs = (): [string, string][] =>
      (() => {
        const sent: string[] = [];
        const queue = createOfflineQueue({
          send: (edit) =>
            s.online
              ? (sent.push(edit.rowId), Promise.resolve())
              : Promise.reject(new Error('offline')),
        });
        for (const row of ['row-1', 'row-2', 'row-3'])
          queue.enqueue(row, { qty: 1 });
        void queue.flush();
        return [
          ['Connection', s.online ? 'online' : 'offline'],
          ['Queued edits waiting', String(queue.items.length)],
          [
            'Order',
            queue.items.map((e) => e.rowId).join(' > ') ||
              'sent: ' + sent.join(' > '),
          ],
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
        { id: 'input', field: 'input', header: 'Measure', width: 260 },
        { id: 'result', field: 'result', header: 'Value', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Offline Edit Queue and Recovery',
    });
    const update = () => demo.grid.setRows(rows());
    demo.toggle('Online', false, (checked) => {
      s.online = checked;
      update();
    });
  },
} satisfies Example;
