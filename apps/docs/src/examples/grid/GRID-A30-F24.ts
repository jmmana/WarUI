import { mountGridDemo } from './_demo/index.js';
import { exportGridRepro, isGridReproBundle } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, exportGridRepro, isGridReproBundle } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const bundle = exportGridRepro({ sortable: true }, Array.from({ length: 500 }, (_, i) => ({ id: i })), { browser: 'Chrome 130' }, 'Sort is wrong', 50);\n    const ok = isGridReproBundle(JSON.parse(JSON.stringify(bundle)));\n    const pairs: [string, string][] = [\n      ['Rows kept', String(bundle.rows.length)],\n      ['Environment', JSON.stringify(bundle.environment)],\n      ['Valid after round trip', String(ok)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Reproduction bundle\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F24',
  title: 'Reproduction bundle',
  description:
    'Options, a row sample and environment info export as one validated bundle.',
  expectedBehavior:
    'Rows are capped and the bundle validates after a JSON round trip.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'exportGridRepro',
      description:
        'Exports a reproduction bundle capped at maxRows with the environment info.',
    },
    {
      kind: 'Function',
      name: 'isGridReproBundle',
      description: 'Validates an imported bundle.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const bundle = exportGridRepro(
      { sortable: true },
      Array.from({ length: 500 }, (_, i) => ({ id: i })),
      { browser: 'Chrome 130' },
      'Sort is wrong',
      50,
    );
    const ok = isGridReproBundle(JSON.parse(JSON.stringify(bundle)));
    const pairs: [string, string][] = [
      ['Rows kept', String(bundle.rows.length)],
      ['Environment', JSON.stringify(bundle.environment)],
      ['Valid after round trip', String(ok)],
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
      label: 'Reproduction bundle',
    });
    void demo;
  },
} satisfies Example;
