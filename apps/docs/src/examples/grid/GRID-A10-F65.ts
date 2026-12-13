import { mountGridDemo } from './_demo/index.js';
import { createGridFilterEvaluation } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridFilterEvaluation } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = Array.from({ length: 10 }, (_, i) => i + 1);\n    const steps: number[] = [];\n    const done = await createGridFilterEvaluation(rows, (n) => n % 3 === 0, 4).run((d) => steps.push(d));\n    const e = createGridFilterEvaluation(rows, () => true, 4);\n    const cancelled = await e.run(() => e.cancelFilterEvaluation());\n    const pairs: [string, string][] = [\n      ['Matches', String(done?.join(', '))],\n      ['Progress', steps.join(', ')],\n      ['Cancelled run', String(cancelled)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Worker-based filter evaluation\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F65',
  title: 'Worker-based filter evaluation',
  description: 'Filtering runs in chunks with progress and can be cancelled.',
  expectedBehavior:
    'A completed run returns matches and a cancelled run returns nothing.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridFilterEvaluation',
      description:
        'Chunked, cancellable filter evaluation (the same contract a worker implements).',
    },
  ],
  sources: gridSources(snippet),
  async render(target) {
    const rows = Array.from({ length: 10 }, (_, i) => i + 1);
    const steps: number[] = [];
    const done = await createGridFilterEvaluation(
      rows,
      (n) => n % 3 === 0,
      4,
    ).run((d) => steps.push(d));
    const e = createGridFilterEvaluation(rows, () => true, 4);
    const cancelled = await e.run(() => e.cancelFilterEvaluation());
    const pairs: [string, string][] = [
      ['Matches', String(done?.join(', '))],
      ['Progress', steps.join(', ')],
      ['Cancelled run', String(cancelled)],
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
      label: 'Worker-based filter evaluation',
    });
    void demo;
  },
} satisfies Example;
