import { mountGridDemo } from './_demo/index.js';
import { gridAdaptivePopup, gridClosePopup } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridAdaptivePopup, gridClosePopup } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n\n    const pairs: [string, string][] = [\n      ['Width 900', JSON.stringify(gridAdaptivePopup(900, { breakpoint: 640, mode: 'bottomSheet' }))],\n      ['Width 400 bottomSheet', JSON.stringify(gridAdaptivePopup(400, { breakpoint: 640, mode: 'bottomSheet' }))],\n      ['Width 400 fullscreen', JSON.stringify(gridAdaptivePopup(400, { breakpoint: 640, mode: 'fullscreen' }))],\n      ['Close restores', JSON.stringify(gridClosePopup({ focusedCell: 'B3', scrollTop: 120 }))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Adaptive popups and dialogs on small screens\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F33',
  title: 'Adaptive popups and dialogs on small screens',
  description:
    'Below a breakpoint, popups become full-screen or bottom sheets with larger touch targets and closing keeps grid state.',
  expectedBehavior: 'Widths below the breakpoint switch the popup mode.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridAdaptivePopup',
      description:
        'Popups switch to the adaptive mode below the breakpoint; touch targets grow to 44px there.',
    },
    {
      kind: 'Function',
      name: 'gridClosePopup',
      description: 'Closing restores grid state and focus.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pairs: [string, string][] = [
      [
        'Width 900',
        JSON.stringify(
          gridAdaptivePopup(900, { breakpoint: 640, mode: 'bottomSheet' }),
        ),
      ],
      [
        'Width 400 bottomSheet',
        JSON.stringify(
          gridAdaptivePopup(400, { breakpoint: 640, mode: 'bottomSheet' }),
        ),
      ],
      [
        'Width 400 fullscreen',
        JSON.stringify(
          gridAdaptivePopup(400, { breakpoint: 640, mode: 'fullscreen' }),
        ),
      ],
      [
        'Close restores',
        JSON.stringify(gridClosePopup({ focusedCell: 'B3', scrollTop: 120 })),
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
      label: 'Adaptive popups and dialogs on small screens',
    });
    void demo;
  },
} satisfies Example;
