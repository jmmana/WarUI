import { mountGridDemo } from './_demo/index.js';
import { GridRendererLifecycle } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridRendererLifecycle } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const log: string[] = [];\n    const lc = new GridRendererLifecycle<{ n: string }>({ mount: (_h, r) => { log.push('mount ' + r.n); }, update: (_h, r, _i, p) => { log.push('update ' + r.n + ' from ' + p); }, unmount: () => { log.push('unmount'); } });\n    lc.render('c0', 'r1', { n: 'Ada' }, 0);\n    lc.render('c0', 'r2', { n: 'Linus' }, 1);\n    lc.destroy();\n    const pairs: [string, string][] = log.map((l, i) => [String(i + 1), l] as [string, string]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Recycling-aware renderer lifecycle\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F05',
  title: 'Recycling-aware renderer lifecycle',
  description:
    'A renderer is mounted once then updated as rows scroll through it.',
  expectedBehavior:
    'Mounts stay at 1, updates carry the previous row id, destroy unmounts once.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridRendererLifecycle',
      description:
        'Tracks renderer mounts so unmount is called exactly once per mount and errors are isolated.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const log: string[] = [];
    const lc = new GridRendererLifecycle<{ n: string }>({
      mount: (_h, r) => {
        log.push('mount ' + r.n);
      },
      update: (_h, r, _i, p) => {
        log.push('update ' + r.n + ' from ' + p);
      },
      unmount: () => {
        log.push('unmount');
      },
    });
    lc.render('c0', 'r1', { n: 'Ada' }, 0);
    lc.render('c0', 'r2', { n: 'Linus' }, 1);
    lc.destroy();
    const pairs: [string, string][] = log.map(
      (l, i) => [String(i + 1), l] as [string, string],
    );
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
      label: 'Recycling-aware renderer lifecycle',
    });
    void demo;
  },
} satisfies Example;
