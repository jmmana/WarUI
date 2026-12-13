import { mountGridDemo } from './_demo/index.js';
import {
  createEditPhaseTimer,
  batchEditReport,
  cloneRowsForEdit,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createEditPhaseTimer, batchEditReport, cloneRowsForEdit } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    let t = 0;\n    const timer = createEditPhaseTimer(() => t);\n    timer.start('keystroke');\n    t = 6;\n    timer.end('keystroke');\n    const batch = batchEditReport(120, 60, 18);\n    const pairs: [string, string][] = [\n      ['Keystroke samples', timer.samples('keystroke').join(', ') + ' ms'],\n      ['Batch total', `${batch.totalMs} ms`],\n      ['Per cell', `${batch.perCellMs} ms`],\n      ['Validator', `${batch.validatorMs} ms`],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Edit latency benchmark\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A28-F10',
  title: 'Edit latency benchmark',
  description:
    'Each edit phase is timed on its own, batch edits report total and per-cell latency and validators are separate.',
  expectedBehavior:
    'Phase samples and per-cell batch latency are shown with validator cost on its own line.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createEditPhaseTimer',
      description: 'Records phase timings from start/end marks.',
    },
    {
      kind: 'Function',
      name: 'batchEditReport',
      description:
        'Batch edit report with total and per-cell latency; validator cost reported separately.',
    },
    {
      kind: 'Function',
      name: 'cloneRowsForEdit',
      description:
        'Each iteration edits a copy so all start from identical data.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let t = 0;
    const timer = createEditPhaseTimer(() => t);
    timer.start('keystroke');
    t = 6;
    timer.end('keystroke');
    const batch = batchEditReport(120, 60, 18);
    const pairs: [string, string][] = [
      ['Keystroke samples', timer.samples('keystroke').join(', ') + ' ms'],
      ['Batch total', `${batch.totalMs} ms`],
      ['Per cell', `${batch.perCellMs} ms`],
      ['Validator', `${batch.validatorMs} ms`],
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
      label: 'Edit latency benchmark',
    });
    void demo;
  },
} satisfies Example;
