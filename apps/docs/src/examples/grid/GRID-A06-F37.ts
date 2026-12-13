import { mountGridDemo } from './_demo/index.js';
import {
  gridDockedOffset,
  gridDockedIntersection,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridDockedOffset, gridDockedIntersection } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const edge = { x: 40, y: 30 };\n    const cell = gridDockedIntersection(500, 300, { x: 700, y: 400 }, { dockColumn: true, dockRow: true }, edge);\n    const pairs: [string, string][] = [\n      ['Scroll 100', String(gridDockedOffset(500, 100, 40))],\n      ['Scroll 700 (docked)', String(gridDockedOffset(500, 700, 40))],\n      ['Back to 100', String(gridDockedOffset(500, 100, 40))],\n      ['Intersection cell', cell.x + ', ' + cell.y + ' interactive ' + cell.interactive],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Temporary row and column docking\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F37',
  title: 'Temporary row and column docking',
  description:
    'A column docks after crossing its edge and un-docks when scrolling back.',
  expectedBehavior: 'Natural 500 docks at scroll+40; reversing restores 500.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridDockedOffset',
      description:
        'Offset applied to a docked column: it docks only after crossing its boundary and returns when scrolling back.',
    },
    {
      kind: 'Function',
      name: 'gridDockedIntersection',
      description:
        'Docking a row and a column: only the intersection cell stays single and interactive.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const edge = { x: 40, y: 30 };
    const cell = gridDockedIntersection(
      500,
      300,
      { x: 700, y: 400 },
      { dockColumn: true, dockRow: true },
      edge,
    );
    const pairs: [string, string][] = [
      ['Scroll 100', String(gridDockedOffset(500, 100, 40))],
      ['Scroll 700 (docked)', String(gridDockedOffset(500, 700, 40))],
      ['Back to 100', String(gridDockedOffset(500, 100, 40))],
      [
        'Intersection cell',
        cell.x + ', ' + cell.y + ' interactive ' + cell.interactive,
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
      label: 'Temporary row and column docking',
    });
    void demo;
  },
} satisfies Example;
