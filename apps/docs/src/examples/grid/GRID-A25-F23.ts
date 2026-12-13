import { mountGridDemo } from './_demo/index.js';
import {
  gridRowHeightFromTokens,
  gridRowHeightAtZoom,
  gridFitsTextSpacing,
  gridReflowScroll,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridRowHeightFromTokens, gridRowHeightAtZoom, gridFitsTextSpacing, gridReflowScroll } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst base = { fontSizeBase: 14, lineHeight: 1.5, density: 1 };\n    const pairs: [string, string][] = [\n      ['Comfortable', String(gridRowHeightFromTokens(base)) + 'px'],\n      ['Compact (0.8)', String(gridRowHeightFromTokens({ ...base, density: 0.8 })) + 'px'],\n      ['Zoom 200%', String(gridRowHeightAtZoom(base, 2)) + 'px'],\n      ['Fits text spacing', String(gridFitsTextSpacing(base))],\n      ['320px reflow', JSON.stringify(gridReflowScroll(320, 900))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Typography scaling, zoom and rem-based sizing\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F23',
  title: 'Typography scaling, zoom and rem-based sizing',
  description:
    'Row height derives from font and line-height tokens times the density factor and scales with zoom without clipping text.',
  expectedBehavior:
    'Zoom to 200 percent doubles the row height; at 320px only the table scrolls.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridRowHeightFromTokens',
      description:
        'Row height in px from font size, line height and the density factor.',
    },
    {
      kind: 'Function',
      name: 'gridRowHeightAtZoom',
      description:
        'Zoom scales font size; row height follows so text never clips.',
    },
    {
      kind: 'Function',
      name: 'gridFitsTextSpacing',
      description:
        'WCAG 1.4.12 text spacing overrides: required minimum extra space still fits the row.',
    },
    {
      kind: 'Function',
      name: 'gridReflowScroll',
      description:
        'Reflow check: below 320 CSS px only the table scrolls horizontally.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const base = { fontSizeBase: 14, lineHeight: 1.5, density: 1 };
    const pairs: [string, string][] = [
      ['Comfortable', String(gridRowHeightFromTokens(base)) + 'px'],
      [
        'Compact (0.8)',
        String(gridRowHeightFromTokens({ ...base, density: 0.8 })) + 'px',
      ],
      ['Zoom 200%', String(gridRowHeightAtZoom(base, 2)) + 'px'],
      ['Fits text spacing', String(gridFitsTextSpacing(base))],
      ['320px reflow', JSON.stringify(gridReflowScroll(320, 900))],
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
      label: 'Typography scaling, zoom and rem-based sizing',
    });
    void demo;
  },
} satisfies Example;
