import { mountGridDemo } from './_demo/index.js';
import { scheduleGridGantt } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, scheduleGridGantt } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const r = scheduleGridGantt([{ id: 'Design', duration: 2 }, { id: 'Build', duration: 3, dependsOn: ['Design'] }, { id: 'Docs', duration: 1, dependsOn: ['Design'] }, { id: 'Ship', duration: 2, dependsOn: ['Build', 'Docs'] }]);\n    const pairs: [string, string][] = [\n      ['Starts', JSON.stringify(r.start)],\n      ['Project length', `${r.end} days`],\n      ['Critical path', r.criticalPath.join(' > ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Gantt dependencies and critical path\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-X-F11',
  title: 'Gantt dependencies and critical path',
  description:
    'Tasks schedule after their dependencies and the longest chain is the critical path.',
  expectedBehavior: 'The path through the longest tasks sets the end date.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'scheduleGridGantt',
      description:
        'Schedules tasks by dependencies (finish-to-start) and returns the critical path.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const r = scheduleGridGantt([
      { id: 'Design', duration: 2 },
      { id: 'Build', duration: 3, dependsOn: ['Design'] },
      { id: 'Docs', duration: 1, dependsOn: ['Design'] },
      { id: 'Ship', duration: 2, dependsOn: ['Build', 'Docs'] },
    ]);
    const pairs: [string, string][] = [
      ['Starts', JSON.stringify(r.start)],
      ['Project length', `${r.end} days`],
      ['Critical path', r.criticalPath.join(' > ')],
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
      label: 'Gantt dependencies and critical path',
    });
    void demo;
  },
} satisfies Example;
