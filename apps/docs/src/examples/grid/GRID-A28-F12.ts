import { mountGridDemo } from './_demo/index.js';
import {
  streamUpdates,
  simulateStreaming,
  saturationPoint,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, streamUpdates, simulateStreaming, saturationPoint } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rates = [200, 800, 1600, 3200];\n    const results = rates.map((o) => simulateStreaming(o, 1500, 5, 4000));\n    const pairs: [string, string][] = [\n      ...results.map((r): [string, string] => [`Offered ${r.offeredPerSec}/s`, `applied ${Math.round(r.throughputPerSec)}/s`]),\n      ['Saturation point', String(saturationPoint(results))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Streaming updates throughput\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A28-F12',
  title: 'Streaming updates throughput',
  description:
    'A seeded update stream is applied with a backlog cap; throughput is shown against offered rate with a saturation point.',
  expectedBehavior:
    'Applied throughput tracks the offered rate until capacity is reached.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'streamUpdates',
      description:
        'Deterministic update stream: row indexes and kind per update for a seed.',
    },
    {
      kind: 'Function',
      name: 'simulateStreaming',
      description:
        'Simulates a harness with a backlog cap; reports applied throughput versus offered rate.',
    },
    {
      kind: 'Function',
      name: 'saturationPoint',
      description:
        'Saturation point: first offered rate whose throughput falls below 95% of offered.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rates = [200, 800, 1600, 3200];
    const results = rates.map((o) => simulateStreaming(o, 1500, 5, 4000));
    const pairs: [string, string][] = [
      ...results.map((r): [string, string] => [
        `Offered ${r.offeredPerSec}/s`,
        `applied ${Math.round(r.throughputPerSec)}/s`,
      ]),
      ['Saturation point', String(saturationPoint(results))],
    ];
    const tableRows: Row[] = pairs.map(([input, result], i) => ({
      id: String(i + 1),
      input,
      result,
    }));
    const demo = mountGridDemo<Row>(target, {
      data: tableRows,
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Streaming updates throughput',
    });
    void demo;
  },
} satisfies Example;
