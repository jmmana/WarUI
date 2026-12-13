import { mountGridDemo } from './_demo/index.js';
import {
  gridWindowRowRange,
  gridPageOffsetForRow,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridWindowRowRange, gridPageOffsetForRow } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const base = { windowHeight: 800, gridTop: 500, rowHeight: 40, rowCount: 1_000_000 };\n    const a = gridWindowRowRange({ ...base, pageScroll: 40500 });\n    const b = gridWindowRowRange({ ...base, gridTop: 1500, pageScroll: 40500 });\n    const pairs: [string, string][] = [\n      ['Rows in dataset', '1000000'],\n      ['Rendered rows', String(a.last - a.first + 1)],\n      ['Range', a.first + ' to ' + a.last],\n      ['After 1000px of content above', b.first + ' to ' + b.last],\n      ['Page offset for row 250', String(gridPageOffsetForRow(250, 40, 500))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Window-scroll row virtualization\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F41',
  title: 'Window-scroll row virtualization',
  description: 'The page scrolls and only nearby rows are rendered.',
  expectedBehavior:
    'A million-row grid renders about 25 rows; moving the grid down changes the range.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridWindowRowRange',
      description:
        'Rendered row interval when the page (window) is the scroll container.',
    },
    {
      kind: 'Function',
      name: 'gridPageOffsetForRow',
      description: 'Page offset for a row, to feed window.scrollTo.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const base = {
      windowHeight: 800,
      gridTop: 500,
      rowHeight: 40,
      rowCount: 1_000_000,
    };
    const a = gridWindowRowRange({ ...base, pageScroll: 40500 });
    const b = gridWindowRowRange({ ...base, gridTop: 1500, pageScroll: 40500 });
    const pairs: [string, string][] = [
      ['Rows in dataset', '1000000'],
      ['Rendered rows', String(a.last - a.first + 1)],
      ['Range', a.first + ' to ' + a.last],
      ['After 1000px of content above', b.first + ' to ' + b.last],
      ['Page offset for row 250', String(gridPageOffsetForRow(250, 40, 500))],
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
      label: 'Window-scroll row virtualization',
    });
    void demo;
  },
} satisfies Example;
