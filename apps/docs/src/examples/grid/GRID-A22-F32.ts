import { mountGridDemo } from './_demo/index.js';
import { createClickPopups, placePopup } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createClickPopups, placePopup } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst popups = createClickPopups({ viewport: () => ({ width: 800, height: 600 }) });\nconst near = placePopup({ left: 700, top: 560, width: 80, height: 20 }, { width: 240, height: 160 }, { width: 800, height: 600 });\nconst opened = popups.openPopup({ kind: 'cell', rowId: 'r1', columnId: 'price' }, { left: 100, top: 100, width: 80, height: 20 }, Promise.resolve('Details'));\nconst loading = String(popups.open()[0].loading);\npopups.openPopup({ kind: 'header', columnId: 'price' }, { left: 0, top: 0, width: 80, height: 20 }, 'Header help');\nconst pairs: [string, string][] = [\n  ['Near the bottom-right edge', near.left + ', ' + near.top],\n  ['Loading while promised', loading],\n  ['Open popups after a second click', String(popups.open().length)],\n];\nvoid opened;\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Click popups on cells, rows and headers\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A22-F32',
  title: 'Click popups on cells, rows and headers',
  description:
    'A popup anchored to a cell, row, header or group opens on click or from the API, repositions near edges and closes on outside click, Escape or scroll.',
  expectedBehavior:
    'The popup stays inside the viewport, only one is open unless stacking is on, and promised content shows a loading state.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createClickPopups',
      description: 'Creates the popup manager behind grid.openPopup.',
    },
    {
      kind: 'Function',
      name: 'placePopup',
      description: 'Computes the anchored position.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const popups = createClickPopups({
      viewport: () => ({ width: 800, height: 600 }),
    });
    const near = placePopup(
      { left: 700, top: 560, width: 80, height: 20 },
      { width: 240, height: 160 },
      { width: 800, height: 600 },
    );
    const opened = popups.openPopup(
      { kind: 'cell', rowId: 'r1', columnId: 'price' },
      { left: 100, top: 100, width: 80, height: 20 },
      Promise.resolve('Details'),
    );
    const loading = String(popups.open()[0].loading);
    popups.openPopup(
      { kind: 'header', columnId: 'price' },
      { left: 0, top: 0, width: 80, height: 20 },
      'Header help',
    );
    const pairs: [string, string][] = [
      ['Near the bottom-right edge', near.left + ', ' + near.top],
      ['Loading while promised', loading],
      ['Open popups after a second click', String(popups.open().length)],
    ];
    void opened;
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
      label: 'Click popups on cells, rows and headers',
    });
    void demo;
  },
} satisfies Example;
