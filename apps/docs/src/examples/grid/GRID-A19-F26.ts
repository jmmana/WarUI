import { mountGridDemo } from './_demo/index.js';
import { autoPageSize, createAutoPager } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, autoPageSize, createAutoPager } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst pager = createAutoPager({ pageSize: 10 });\npager.setPage(3);\nconst resized = pager.resize({ bodyHeight: 640, rowHeight: 32 });\nconst pairs: [string, string][] = [\n  ['330 px body, 32 px rows', String(autoPageSize({ bodyHeight: 330, rowHeight: 32 }))],\n  ['With 64 px of pinned rows', String(autoPageSize({ bodyHeight: 330, rowHeight: 32, pinnedHeight: 64 }))],\n  ['Hidden container keeps', String(autoPageSize({ bodyHeight: 0, rowHeight: 32 }, 7))],\n  ['Resize on page 4 of size 10', 'size ' + resized.pageSize + ', page ' + (resized.page + 1)],\n  ['Size selector visible', String(pager.sizeSelectorVisible())],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Auto page size from container height\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A19-F26',
  title: 'Auto page size from container height',
  description:
    'The page size is the number of whole rows that fit the body, recalculated when the container resizes.',
  expectedBehavior:
    'The size equals the rows that fit, a resize keeps the first visible record on its page, and the size selector is hidden.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'autoPageSize',
      description: 'Whole rows that fit a body height.',
    },
    {
      kind: 'Function',
      name: 'createAutoPager',
      description: 'Pager that recalculates on resize with reason auto.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pager = createAutoPager({ pageSize: 10 });
    pager.setPage(3);
    const resized = pager.resize({ bodyHeight: 640, rowHeight: 32 });
    const pairs: [string, string][] = [
      [
        '330 px body, 32 px rows',
        String(autoPageSize({ bodyHeight: 330, rowHeight: 32 })),
      ],
      [
        'With 64 px of pinned rows',
        String(
          autoPageSize({ bodyHeight: 330, rowHeight: 32, pinnedHeight: 64 }),
        ),
      ],
      [
        'Hidden container keeps',
        String(autoPageSize({ bodyHeight: 0, rowHeight: 32 }, 7)),
      ],
      [
        'Resize on page 4 of size 10',
        'size ' + resized.pageSize + ', page ' + (resized.page + 1),
      ],
      ['Size selector visible', String(pager.sizeSelectorVisible())],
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
      label: 'Auto page size from container height',
    });
    void demo;
  },
} satisfies Example;
