import { mountGridDemo } from './_demo/index.js';
import { createDeltaBatcher } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [];

const snippet =
  "import { defineWarGrid, createDeltaBatcher } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { messages: \"200\", max: \"500\" };\nconst inputs: string[] = [];\nconst pairs = (): [string, string][] => (() => {const flushed: string[] = [];\n      const batcher = createDeltaBatcher<{ id: string; v: number }>({ getId: (r) => r.id, onFlush: (d) => flushed.push(...d.map((x) => x.type + ' ' + (x.type === 'add' ? x.row.id : x.id))), maxPending: Number(s.max) });\n      const count = Number(s.messages);\n      for (let i = 0; i < count; i++) batcher.push({ type: 'update', id: 'row-' + String(i % 5), changes: { v: i } });\n      batcher.flush();\n      return [['Messages received', String(count)], ['Changes delivered', String(flushed.length)], ['Saved by coalescing', String(batcher.saved)], ...flushed.slice(0, 6).map((f, i): [string, string] => ['Flushed change ' + String(i + 1), f])];})();\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Stream batching, coalescing and backpressure\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Measure\", width: 260 },\n  { id: 'result', field: 'result', header: \"Value\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A04-F23',
  title: 'Stream batching, coalescing and backpressure',
  description:
    'Fast streams are grouped into one update per interval, repeated updates to a row merge, and a flood flushes early.',
  expectedBehavior:
    'Many messages become few changes; the counter shows how many deltas coalescing saved.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createDeltaBatcher',
      description: 'Batch, coalesce and flush deltas.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { messages: '200', max: '500' };
    const pairs = (): [string, string][] =>
      (() => {
        const flushed: string[] = [];
        const batcher = createDeltaBatcher<{ id: string; v: number }>({
          getId: (r) => r.id,
          onFlush: (d) =>
            flushed.push(
              ...d.map(
                (x) => x.type + ' ' + (x.type === 'add' ? x.row.id : x.id),
              ),
            ),
          maxPending: Number(s.max),
        });
        const count = Number(s.messages);
        for (let i = 0; i < count; i++)
          batcher.push({
            type: 'update',
            id: 'row-' + String(i % 5),
            changes: { v: i },
          });
        batcher.flush();
        return [
          ['Messages received', String(count)],
          ['Changes delivered', String(flushed.length)],
          ['Saved by coalescing', String(batcher.saved)],
          ...flushed
            .slice(0, 6)
            .map((f, i): [string, string] => [
              'Flushed change ' + String(i + 1),
              f,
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
        { id: 'input', field: 'input', header: 'Measure', width: 260 },
        { id: 'result', field: 'result', header: 'Value', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Stream batching, coalescing and backpressure',
    });
    const update = () => demo.grid.setRows(rows());
    demo.select(
      'Messages',
      [
        ['20', '20'],
        ['200', '200'],
        ['2000', '2000'],
      ],
      (value) => {
        s.messages = value;
        update();
      },
      '200',
    );
    demo.select(
      'Flush early at',
      [
        ['3', '3 pending rows'],
        ['500', '500 pending rows'],
      ],
      (value) => {
        s.max = value;
        update();
      },
      '500',
    );
  },
} satisfies Example;
