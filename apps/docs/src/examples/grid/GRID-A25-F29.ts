import { mountGridDemo } from './_demo/index.js';
import { gridLinesFor, gridLinesAttributes } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridLinesFor, gridLinesAttributes } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n\n    const pairs: [string, string][] = (['both', 'horizontal', 'vertical', 'none'] as const).map((m) => {\n      const l = gridLinesFor(m);\n      return [m, 'rows ' + l.rowBorders + ', columns ' + l.columnBorders + ', header separators ' + l.headerSeparators];\n    });\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Grid line and border toggles\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F29',
  title: 'Grid line and border toggles',
  description:
    'Grid lines can be both, horizontal, vertical or none, with an optional outer border.',
  expectedBehavior: 'Each mode shows exactly the documented lines.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridLinesFor',
      description:
        'Exactly the documented lines for each mode; header separators follow the setting.',
    },
    {
      kind: 'Function',
      name: 'gridLinesAttributes',
      description: 'gridLinesAttributes',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pairs: [string, string][] = (
      ['both', 'horizontal', 'vertical', 'none'] as const
    ).map((m) => {
      const l = gridLinesFor(m);
      return [
        m,
        'rows ' +
          l.rowBorders +
          ', columns ' +
          l.columnBorders +
          ', header separators ' +
          l.headerSeparators,
      ];
    });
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
      label: 'Grid line and border toggles',
    });
    void demo;
  },
} satisfies Example;
