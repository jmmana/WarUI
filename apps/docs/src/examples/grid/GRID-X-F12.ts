import { mountGridDemo } from './_demo/index.js';
import { levelGridResources } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, levelGridResources } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const r = levelGridResources([{ id: 'Build', resource: 'Ana', start: 0, duration: 3 }, { id: 'Review', resource: 'Ana', start: 1, duration: 2 }, { id: 'Docs', resource: 'Bob', start: 1, duration: 2 }]);\n    const pairs: [string, string][] = [\n      ['Leveled starts', r.map((t) => `${t.id}@${t.start}`).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Resource scheduling and leveling\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-X-F12',
  title: 'Resource scheduling and leveling',
  description:
    'Overlapping tasks for one resource are pushed later and calendars skip days off.',
  expectedBehavior: 'The second task for Ana starts after the first ends.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'levelGridResources',
      description:
        'Levels resources: tasks of the same resource that overlap are pushed after the previous one.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const r = levelGridResources([
      { id: 'Build', resource: 'Ana', start: 0, duration: 3 },
      { id: 'Review', resource: 'Ana', start: 1, duration: 2 },
      { id: 'Docs', resource: 'Bob', start: 1, duration: 2 },
    ]);
    const pairs: [string, string][] = [
      ['Leveled starts', r.map((t) => `${t.id}@${t.start}`).join(', ')],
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
      label: 'Resource scheduling and leveling',
    });
    void demo;
  },
} satisfies Example;
