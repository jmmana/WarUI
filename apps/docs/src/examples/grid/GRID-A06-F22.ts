import { mountGridDemo } from './_demo/index.js';
import {
  GRID_FRAME_TRACE_SCHEMA_VERSION,
  GridFrameInstrumentation,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GRID_FRAME_TRACE_SCHEMA_VERSION, GridFrameInstrumentation } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const over: number[] = [];\n    const f = new GridFrameInstrumentation(true, 16, (ms) => over.push(ms));\n    f.record('scroll', 3); f.record('renderer', 18); f.endFrame();\n    f.record('patch', 4); f.record('measure', 2); f.endFrame();\n    const s = f.getFrameStats();\n    const pairs: [string, string][] = [\n      ['Frames', String(s.frames)],\n      ['Over budget', String(s.overBudget) + ' (' + over.join(', ') + 'ms)'],\n      ['Renderer phase', s.phases.renderer + 'ms'],\n      ['Trace schema', String(GRID_FRAME_TRACE_SCHEMA_VERSION)],\n      ['Values are', 'environment-specific measurements'],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Frame-budget instrumentation\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F22',
  title: 'Frame-budget instrumentation',
  description: 'Opt-in local instrumentation attributes frame time to phases.',
  expectedBehavior:
    'Renderer exceeds the 16ms budget in frame one; nothing leaves the browser.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GRID_FRAME_TRACE_SCHEMA_VERSION',
      description: 'GRID_FRAME_TRACE_SCHEMA_VERSION',
    },
    {
      kind: 'Function',
      name: 'GridFrameInstrumentation',
      description:
        'Opt-in, local-only frame instrumentation. When disabled, record() is a constant-time flag check.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const over: number[] = [];
    const f = new GridFrameInstrumentation(true, 16, (ms) => over.push(ms));
    f.record('scroll', 3);
    f.record('renderer', 18);
    f.endFrame();
    f.record('patch', 4);
    f.record('measure', 2);
    f.endFrame();
    const s = f.getFrameStats();
    const pairs: [string, string][] = [
      ['Frames', String(s.frames)],
      ['Over budget', String(s.overBudget) + ' (' + over.join(', ') + 'ms)'],
      ['Renderer phase', s.phases.renderer + 'ms'],
      ['Trace schema', String(GRID_FRAME_TRACE_SCHEMA_VERSION)],
      ['Values are', 'environment-specific measurements'],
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
      label: 'Frame-budget instrumentation',
    });
    void demo;
  },
} satisfies Example;
