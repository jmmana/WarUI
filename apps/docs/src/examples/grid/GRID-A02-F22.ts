import { mountGridDemo } from './_demo/index.js';
import { GridResourceTracker, gridLeakAudit } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridResourceTracker, gridLeakAudit } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst clean = gridLeakAudit(100);\nconst t = new GridResourceTracker();\nconst releases = [t.acquire('listeners'), t.acquire('observers')];\nt.acquire('timers');\nt.destroy(releases);\n    const pairs: [string, string][] = [\n      ['After 100 cycles', JSON.stringify(clean.diagnostics) + ' leaked=' + clean.leaked],\n      ['Instance with a forgotten timer', JSON.stringify(t.getDiagnostics())],\n      ['onDestroyed', String(t.destroyed)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Disposal and Leak Audit Panel\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F22',
  title: 'Disposal and Leak Audit Panel',
  description:
    'Diagnostics count listeners, observers, timers and interop references and 100 create/destroy cycles must return to the baseline.',
  expectedBehavior:
    'The audit passes after 100 cycles and a forgotten timer shows up as a leak.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridResourceTracker',
      description: 'Counters for resources a grid instance holds.',
    },
    {
      kind: 'Function',
      name: 'gridLeakAudit',
      description:
        'Runs N create/destroy cycles and returns the diagnostics after them; they must equal the baseline.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const clean = gridLeakAudit(100);
    const t = new GridResourceTracker();
    const releases = [t.acquire('listeners'), t.acquire('observers')];
    t.acquire('timers');
    t.destroy(releases);
    const pairs: [string, string][] = [
      [
        'After 100 cycles',
        JSON.stringify(clean.diagnostics) + ' leaked=' + clean.leaked,
      ],
      ['Instance with a forgotten timer', JSON.stringify(t.getDiagnostics())],
      ['onDestroyed', String(t.destroyed)],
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
      label: 'Disposal and Leak Audit Panel',
    });
    void demo;
  },
} satisfies Example;
