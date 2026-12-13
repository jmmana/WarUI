import { mountGridDemo } from './_demo/index.js';
import {
  gridStickyHeaderState,
  gridHeaderScrollLeft,
  gridStickyCss,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridStickyHeaderState, gridHeaderScrollLeft, gridStickyCss } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n\n    const pairs: [string, string][] = [\n      ['Grid at top 80', JSON.stringify(gridStickyHeaderState(80, 600, 40, { offset: 56 }))],\n      ['Scrolled 100px past', JSON.stringify(gridStickyHeaderState(-100, 600, 40, { offset: 56 }))],\n      ['Body almost gone', JSON.stringify(gridStickyHeaderState(-570, 600, 40, { offset: 56 }))],\n      ['Header scrollLeft for body 120', String(gridHeaderScrollLeft(120))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Sticky headers while the page scrolls\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F25',
  title: 'Sticky headers while the page scrolls',
  description:
    'The header sticks below a fixed page offset while any part of the body is visible.',
  expectedBehavior:
    'The header sticks at 56px while scrolling and releases when the body leaves.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridStickyHeaderState',
      description:
        'Whether the header is stuck: any part of the body is in view and the header scrolled above the offset line.',
    },
    {
      kind: 'Function',
      name: 'gridHeaderScrollLeft',
      description:
        'Header scrollLeft mirrors the body scrollLeft so columns stay aligned.',
    },
    {
      kind: 'Function',
      name: 'gridStickyCss',
      description: 'gridStickyCss',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pairs: [string, string][] = [
      [
        'Grid at top 80',
        JSON.stringify(gridStickyHeaderState(80, 600, 40, { offset: 56 })),
      ],
      [
        'Scrolled 100px past',
        JSON.stringify(gridStickyHeaderState(-100, 600, 40, { offset: 56 })),
      ],
      [
        'Body almost gone',
        JSON.stringify(gridStickyHeaderState(-570, 600, 40, { offset: 56 })),
      ],
      ['Header scrollLeft for body 120', String(gridHeaderScrollLeft(120))],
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
      label: 'Sticky headers while the page scrolls',
    });
    void demo;
  },
} satisfies Example;
