import { mountGridDemo } from './_demo/index.js';
import {
  showFormulasDisplay,
  createShowFormulasMode,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, showFormulasDisplay, createShowFormulasMode } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const mode = createShowFormulasMode({ total: 80 });\n    const wide = mode.toggle(() => 190);\n    const back = mode.toggle(() => 190);\n    const pairs: [string, string][] = [\n      ['Value', showFormulasDisplay({ formula: '=SUM(A1:A9)', value: 45 }, false)],\n      ['Formula', showFormulasDisplay({ formula: '=SUM(A1:A9)', value: 45 }, true)],\n      ['Width on / off', `${wide.total} / ${back.total}`],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Show formulas instead of values\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F29',
  title: 'Show formulas instead of values',
  description:
    'The toggle shows each formula as stored in locale syntax without changing data, and column widths return when it is off.',
  expectedBehavior:
    'Turning on widens the column to fit formulas and turning off restores the width.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'showFormulasDisplay',
      description:
        'Display text per cell: stored formula in the active locale syntax, or the value.',
    },
    {
      kind: 'Function',
      name: 'createShowFormulasMode',
      description:
        'Remembers column widths so they return when the mode is turned off.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const mode = createShowFormulasMode({ total: 80 });
    const wide = mode.toggle(() => 190);
    const back = mode.toggle(() => 190);
    const pairs: [string, string][] = [
      [
        'Value',
        showFormulasDisplay({ formula: '=SUM(A1:A9)', value: 45 }, false),
      ],
      [
        'Formula',
        showFormulasDisplay({ formula: '=SUM(A1:A9)', value: 45 }, true),
      ],
      ['Width on / off', `${wide.total} / ${back.total}`],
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
      label: 'Show formulas instead of values',
    });
    void demo;
  },
} satisfies Example;
