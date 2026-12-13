import { mountGridDemo } from './_demo/index.js';
import {
  gridPageStickyHeaderOffset,
  gridAlignedColumnEdges,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridPageStickyHeaderOffset, gridAlignedColumnEdges } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const g = { gridTop: 400, gridHeight: 2000, headerHeight: 40, stickyHeaderInset: 60 };\n    const pairs: [string, string][] = [\n      ['Page scroll 100', String(gridPageStickyHeaderOffset({ ...g, pageScroll: 100 }))],\n      ['Page scroll 700', String(gridPageStickyHeaderOffset({ ...g, pageScroll: 700 }))],\n      ['Page scroll 5000 (clamped)', String(gridPageStickyHeaderOffset({ ...g, pageScroll: 5000 }))],\n      ['Column edges at scrollLeft 30', gridAlignedColumnEdges([100, 80, 120], 30).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Sticky header in page flow\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F39',
  title: 'Sticky header in page flow',
  description:
    'The header follows the page scroll below an inset and stops at the grid bottom.',
  expectedBehavior: 'Offset tracks scroll, then clamps at the lower boundary.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridPageStickyHeaderOffset',
      description:
        'Header translate so it sticks below `stickyHeaderInset` while the page scrolls, stopping at the grid bottom.',
    },
    {
      kind: 'Function',
      name: 'gridAlignedColumnEdges',
      description:
        'Header and body columns share one horizontal offset so their edges stay aligned.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const g = {
      gridTop: 400,
      gridHeight: 2000,
      headerHeight: 40,
      stickyHeaderInset: 60,
    };
    const pairs: [string, string][] = [
      [
        'Page scroll 100',
        String(gridPageStickyHeaderOffset({ ...g, pageScroll: 100 })),
      ],
      [
        'Page scroll 700',
        String(gridPageStickyHeaderOffset({ ...g, pageScroll: 700 })),
      ],
      [
        'Page scroll 5000 (clamped)',
        String(gridPageStickyHeaderOffset({ ...g, pageScroll: 5000 })),
      ],
      [
        'Column edges at scrollLeft 30',
        gridAlignedColumnEdges([100, 80, 120], 30).join(', '),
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
      label: 'Sticky header in page flow',
    });
    void demo;
  },
} satisfies Example;
