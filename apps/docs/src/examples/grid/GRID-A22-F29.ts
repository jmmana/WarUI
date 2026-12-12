import { mountGridDemo } from './_demo/index.js';
import { createGridProgress } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridProgress } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst progress = createGridProgress({ minDuration: 150 });\nconst exportTask = progress.start({ label: 'Export', total: 100 });\nconst syncTask = progress.start({ label: 'Sync', total: 100 });\nexportTask.update(100);\nsyncTask.update(50);\nconst combined = progress.state().value;\nexportTask.done();\nsyncTask.cancel();\nconst quick = progress.start({ label: 'Quick' });\nprogress.tick(50);\nconst flicker = progress.bar();\nquick.done();\nconst pairs: [string, string][] = [\n  ['Two determinate tasks', String(Math.round((combined ?? 0) * 100)) + '%'],\n  ['After both finish', String(progress.state().active)],\n  ['Bar for a 50 ms task', String(flicker)],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Toolbar progress indicator\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A22-F29',
  title: 'Toolbar progress indicator',
  description:
    'A slim bar reports determinate and indeterminate tasks, combines several handles and hides when all finish.',
  expectedBehavior:
    'Several tasks combine into one value, indeterminate tasks have no value, and very fast tasks do not flicker the bar.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridProgress',
      description: 'Creates grid.progress with start(), update() and done().',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const progress = createGridProgress({ minDuration: 150 });
    const exportTask = progress.start({ label: 'Export', total: 100 });
    const syncTask = progress.start({ label: 'Sync', total: 100 });
    exportTask.update(100);
    syncTask.update(50);
    const combined = progress.state().value;
    exportTask.done();
    syncTask.cancel();
    const quick = progress.start({ label: 'Quick' });
    progress.tick(50);
    const flicker = progress.bar();
    quick.done();
    const pairs: [string, string][] = [
      [
        'Two determinate tasks',
        String(Math.round((combined ?? 0) * 100)) + '%',
      ],
      ['After both finish', String(progress.state().active)],
      ['Bar for a 50 ms task', String(flicker)],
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
      label: 'Toolbar progress indicator',
    });
    void demo;
  },
} satisfies Example;
