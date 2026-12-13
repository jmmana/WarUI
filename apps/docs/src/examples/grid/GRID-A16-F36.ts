import { mountGridDemo } from './_demo/index.js';
import {
  gridIsMissingGroupValue,
  gridGroupWithMissing,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridIsMissingGroupValue, gridGroupWithMissing } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = [{ g: 'b', v: 1 }, { g: null, v: 10 }, { g: 'a', v: 2 }];\nconst group = gridGroupWithMissing(rows, 'g', 'group', 'v', '(no value)');\nconst hide = gridGroupWithMissing(rows, 'g', 'hide', 'v');\n    const pairs: [string, string][] = [\n      ['group mode', group.groups.map((g) => g.key).join(', ') + ' total ' + group.total],\n      ['hide mode', hide.groups.map((g) => g.key).join(', ') + ' total ' + hide.total + ' hidden ' + hide.hidden],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Bucket for rows with missing group value\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A16-F36',
  title: 'Bucket for rows with missing group value',
  description:
    'Rows without a group value go to a labelled bucket sorted last, or are hidden from totals.',
  expectedBehavior: 'Hide mode excludes the row from the total.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridIsMissingGroupValue',
      description: 'gridIsMissingGroupValue',
    },
    {
      kind: 'Function',
      name: 'gridGroupWithMissing',
      description:
        'Groups rows by field; rows with missing values go to a bucket, are placed after, or are hidden from totals.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { g: 'b', v: 1 },
      { g: null, v: 10 },
      { g: 'a', v: 2 },
    ];
    const group = gridGroupWithMissing(rows, 'g', 'group', 'v', '(no value)');
    const hide = gridGroupWithMissing(rows, 'g', 'hide', 'v');
    const pairs: [string, string][] = [
      [
        'group mode',
        group.groups.map((g) => g.key).join(', ') + ' total ' + group.total,
      ],
      [
        'hide mode',
        hide.groups.map((g) => g.key).join(', ') +
          ' total ' +
          hide.total +
          ' hidden ' +
          hide.hidden,
      ],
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
      label: 'Bucket for rows with missing group value',
    });
    void demo;
  },
} satisfies Example;
