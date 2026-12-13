import { mountGridDemo } from './_demo/index.js';
import { previewGridFilterCount } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, previewGridFilterCount } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = [1, 2, 3, 4, 5, 6];\n    const pairs: [string, string][] = [\n      ['Draft n > 3, all rows', String(previewGridFilterCount(rows, (n) => n > 3))],\n      ['Draft n > 3, visible [1, 2, 4]', String(previewGridFilterCount(rows, (n) => n > 3, { scope: 'visible', visible: [1, 2, 4] }))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Draft result counts\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F64',
  title: 'Draft result counts',
  description:
    'A draft filter shows how many rows it would match before it is applied.',
  expectedBehavior: 'The count uses all rows or only the visible ones.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'previewGridFilterCount',
      description:
        'Counts rows a draft filter would match, without applying it; supports a scope and a callback.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [1, 2, 3, 4, 5, 6];
    const pairs: [string, string][] = [
      [
        'Draft n > 3, all rows',
        String(previewGridFilterCount(rows, (n) => n > 3)),
      ],
      [
        'Draft n > 3, visible [1, 2, 4]',
        String(
          previewGridFilterCount(rows, (n) => n > 3, {
            scope: 'visible',
            visible: [1, 2, 4],
          }),
        ),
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
      label: 'Draft result counts',
    });
    void demo;
  },
} satisfies Example;
