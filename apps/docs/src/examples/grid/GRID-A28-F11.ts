import { mountGridDemo } from './_demo/index.js';
import {
  simulateRemoteRequests,
  gridOverheadMs,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, simulateRemoteRequests, gridOverheadMs } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const r = simulateRemoteRequests([0, 1, 2, 3, 4], { seed: 7, latencyMs: 120, jitterMs: 30, errorRate: 0.4 });\n    const pairs: [string, string][] = [\n      ['Requests in timeline', String(r.timeline.length)],\n      ['Retries', String(r.timeline.filter((t) => t.attempt > 0).length)],\n      ['Cancelled', String(r.cancelled)],\n      ['Network wait', `${r.networkWaitMs} ms`],\n      ['Grid overhead of 900 ms', `${gridOverheadMs(900, r.networkWaitMs)} ms`],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Remote data scenario with simulated network\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A28-F11',
  title: 'Remote data scenario with simulated network',
  description:
    'An in-page seeded server adds latency, jitter and errors; grid overhead excludes the simulated wait.',
  expectedBehavior:
    'The same seed gives the same timeline, retries appear and cancelled requests are counted.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'simulateRemoteRequests',
      description:
        'Seeded simulated server: latency with jitter, injected errors, and supersession counting.',
    },
    {
      kind: 'Function',
      name: 'gridOverheadMs',
      description: 'Grid overhead excludes the simulated network wait.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const r = simulateRemoteRequests([0, 1, 2, 3, 4], {
      seed: 7,
      latencyMs: 120,
      jitterMs: 30,
      errorRate: 0.4,
    });
    const pairs: [string, string][] = [
      ['Requests in timeline', String(r.timeline.length)],
      ['Retries', String(r.timeline.filter((t) => t.attempt > 0).length)],
      ['Cancelled', String(r.cancelled)],
      ['Network wait', `${r.networkWaitMs} ms`],
      ['Grid overhead of 900 ms', `${gridOverheadMs(900, r.networkWaitMs)} ms`],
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
      label: 'Remote data scenario with simulated network',
    });
    void demo;
  },
} satisfies Example;
