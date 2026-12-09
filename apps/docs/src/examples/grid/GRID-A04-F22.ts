import { mountGridDemo } from './_demo/index.js';
import { applyRowDeltas } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [];

const snippet =
  "import { defineWarGrid, applyRowDeltas } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { bad: true };\nconst inputs: string[] = [];\nconst pairs = (): [string, string][] => (() => {type R = { id: string; price: number };\n      const rows: R[] = [{ id: 'AAA', price: 10 }, { id: 'BBB', price: 20 }, { id: 'CCC', price: 30 }];\n      const r = applyRowDeltas<R>(rows, [\n        { type: 'update', id: 'AAA', changes: { price: 11 } },\n        { type: 'add', row: { id: 'DDD', price: 40 } },\n        { type: 'remove', id: 'BBB' },\n        { type: s.bad ? 'update' : 'remove', id: 'ZZZ', changes: {} } as never,\n      ], (x) => x.id);\n      return [...r.rows.map((x): [string, string] => [x.id, 'price ' + String(x.price)]), ...r.rejected.map((x): [string, string] => ['rejected', x.reason])];})();\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Delta streaming (add, update, remove)\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Row\", width: 260 },\n  { id: 'result', field: 'result', header: \"State after the stream\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A04-F22',
  title: 'Delta streaming (add, update, remove)',
  description:
    'A live feed sends small add, update and remove messages that change the rows without reloading them.',
  expectedBehavior:
    'Applying the stream changes only the affected rows; deltas for unknown rows are reported as rejected.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'applyRowDeltas',
      description: 'Apply deltas immutably and report what changed.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { bad: true };
    const pairs = (): [string, string][] =>
      (() => {
        type R = { id: string; price: number };
        const rows: R[] = [
          { id: 'AAA', price: 10 },
          { id: 'BBB', price: 20 },
          { id: 'CCC', price: 30 },
        ];
        const r = applyRowDeltas<R>(
          rows,
          [
            { type: 'update', id: 'AAA', changes: { price: 11 } },
            { type: 'add', row: { id: 'DDD', price: 40 } },
            { type: 'remove', id: 'BBB' },
            {
              type: s.bad ? 'update' : 'remove',
              id: 'ZZZ',
              changes: {},
            } as never,
          ],
          (x) => x.id,
        );
        return [
          ...r.rows.map((x): [string, string] => [
            x.id,
            'price ' + String(x.price),
          ]),
          ...r.rejected.map((x): [string, string] => ['rejected', x.reason]),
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
        { id: 'input', field: 'input', header: 'Row', width: 260 },
        {
          id: 'result',
          field: 'result',
          header: 'State after the stream',
          width: 300,
        },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Delta streaming (add, update, remove)',
    });
    const update = () => demo.grid.setRows(rows());
    demo.toggle('Include a delta for an unknown row', true, (checked) => {
      s.bad = checked;
      update();
    });
  },
} satisfies Example;
