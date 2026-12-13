import { mountGridDemo } from './_demo/index.js';
import { GridService } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridService } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    GridService.instances = 0;\n    const s = new GridService([{ id: '1', title: 'Crash on save' }, { id: '2', title: 'Bug in grid' }, { id: '3', title: 'Bug in list' }]);\n    s.enter(); s.leave(); s.enter();\n    s.setFilter('bug');\n    const sort = s.headerSort('title');\n    s.headerSort('title');\n    const pairs: [string, string][] = [\n      ['Filtered rows', s.keyedRows().map((r) => r.id + ':' + r.title).join(' | ')],\n      ['First sort descriptor', JSON.stringify(sort)],\n      ['Renders', String(s.renders)],\n      ['Active adapter instances', String(GridService.instances)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Ember Octane adapter\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F44',
  title: 'Ember Octane adapter',
  description: 'A tracked filter and typed sort drive keyed rows.',
  expectedBehavior:
    'One render per change; route re-entry keeps one adapter instance.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridService',
      description:
        'Ember Octane style service with tracked state: one adapter per route visit.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    GridService.instances = 0;
    const s = new GridService([
      { id: '1', title: 'Crash on save' },
      { id: '2', title: 'Bug in grid' },
      { id: '3', title: 'Bug in list' },
    ]);
    s.enter();
    s.leave();
    s.enter();
    s.setFilter('bug');
    const sort = s.headerSort('title');
    s.headerSort('title');
    const pairs: [string, string][] = [
      [
        'Filtered rows',
        s
          .keyedRows()
          .map((r) => r.id + ':' + r.title)
          .join(' | '),
      ],
      ['First sort descriptor', JSON.stringify(sort)],
      ['Renders', String(s.renders)],
      ['Active adapter instances', String(GridService.instances)],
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
      label: 'Ember Octane adapter',
    });
    void demo;
  },
} satisfies Example;
