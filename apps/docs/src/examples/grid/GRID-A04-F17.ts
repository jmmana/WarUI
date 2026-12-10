import { mountGridDemo } from './_demo/index.js';
import { createRequestLimiter } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = ['1', '2', '3', '4', '5', '6'];

const snippet =
  "import { defineWarGrid, createRequestLimiter } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { max: \"2\" };\nconst inputs: string[] = ['1','2','3','4','5','6'];\nconst pairs = (): [string, string][] => (() => {const limit = Number(s.max);\n      return inputs.map((v, i): [string, string] => [v, 'starts in wave ' + String(Math.floor(i / limit) + 1) + (i < limit ? ' (runs immediately)' : ' (queued)')]);})();\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Concurrency limit and request backpressure\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Request\", width: 260 },\n  { id: 'result', field: 'result', header: \"Schedule\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A04-F17',
  title: 'Concurrency limit and request backpressure',
  description:
    'Block requests run a few at a time, wait in order, and are dropped when the user scrolls away.',
  expectedBehavior:
    'With a limit of 2, only two of the six requests run at once; the rest are queued and finish in order.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createRequestLimiter',
      description: 'Limiter with concurrency and queue limits.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { max: '2' };
    const pairs = (): [string, string][] =>
      (() => {
        const limit = Number(s.max);
        return inputs.map((v, i): [string, string] => [
          v,
          'starts in wave ' +
            String(Math.floor(i / limit) + 1) +
            (i < limit ? ' (runs immediately)' : ' (queued)'),
        ]);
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
        { id: 'input', field: 'input', header: 'Request', width: 260 },
        { id: 'result', field: 'result', header: 'Schedule', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Concurrency limit and request backpressure',
    });
    const update = () => demo.grid.setRows(rows());
    demo.select(
      'Max concurrent',
      [
        ['1', '1'],
        ['2', '2'],
        ['3', '3'],
        ['6', '6'],
      ],
      (value) => {
        s.max = value;
        update();
      },
      '2',
    );
  },
} satisfies Example;
