import { mountGridDemo } from './_demo/index.js';
import {
  gridResolveScope,
  gridPopupScopeAttributes,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridResolveScope, gridPopupScopeAttributes } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst page = { theme: 'dark' };\nconst compactPanel = { density: 'compact', parent: page };\nconst lightPanel = { theme: 'light', parent: page };\n    const pairs: [string, string][] = [\n      ['Grid in dark page', JSON.stringify(gridResolveScope({ parent: page }))],\n      ['Grid in compact panel', JSON.stringify(gridResolveScope({ parent: compactPanel }))],\n      ['Grid in light panel', JSON.stringify(gridResolveScope({ parent: lightPanel }))],\n      ['Popup of compact grid', JSON.stringify(gridPopupScopeAttributes({ parent: compactPanel }))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Multiple scoped themes on one page\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F07',
  title: 'Multiple scoped themes on one page',
  description:
    'The nearest data-war-theme and data-war-density ancestor wins, scopes nest independently and popups inherit the grid scope.',
  expectedBehavior: 'Two grids resolve different themes without leakage.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridResolveScope',
      description:
        'The nearest ancestor value wins; an explicit option beats any ancestor.',
    },
    {
      kind: 'Function',
      name: 'gridPopupScopeAttributes',
      description:
        'Popups use the scope of the grid that opened them, even when portalled to the body.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const page = { theme: 'dark' };
    const compactPanel = { density: 'compact', parent: page };
    const lightPanel = { theme: 'light', parent: page };
    const pairs: [string, string][] = [
      ['Grid in dark page', JSON.stringify(gridResolveScope({ parent: page }))],
      [
        'Grid in compact panel',
        JSON.stringify(gridResolveScope({ parent: compactPanel })),
      ],
      [
        'Grid in light panel',
        JSON.stringify(gridResolveScope({ parent: lightPanel })),
      ],
      [
        'Popup of compact grid',
        JSON.stringify(gridPopupScopeAttributes({ parent: compactPanel })),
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
      label: 'Multiple scoped themes on one page',
    });
    void demo;
  },
} satisfies Example;
