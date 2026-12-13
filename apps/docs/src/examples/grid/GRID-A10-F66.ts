import { mountGridDemo } from './_demo/index.js';
import { createGridReadOnlyFilter } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridReadOnlyFilter } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const f = createGridReadOnlyFilter('status = open');\n    const user = f.userEdit('status = closed');\n    f.setFilterModel('status = blocked');\n    const pairs: [string, string][] = [\n      ['User edit accepted', String(user)],\n      ['State', JSON.stringify(f.getFilterReadOnlyState())],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Read-only filter surfaces\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F66',
  title: 'Read-only filter surfaces',
  description:
    'The filter UI can display a model without letting users change it.',
  expectedBehavior:
    'User edits are refused while code can still set the model.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridReadOnlyFilter',
      description:
        'Read-only filter surface: shows the model but refuses user edits until unlocked; code can still set it.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const f = createGridReadOnlyFilter('status = open');
    const user = f.userEdit('status = closed');
    f.setFilterModel('status = blocked');
    const pairs: [string, string][] = [
      ['User edit accepted', String(user)],
      ['State', JSON.stringify(f.getFilterReadOnlyState())],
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
      label: 'Read-only filter surfaces',
    });
    void demo;
  },
} satisfies Example;
