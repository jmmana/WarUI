import { mountGridDemo } from './_demo/index.js';
import { presentGridFilterRow } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, presentGridFilterRow } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const full = presentGridFilterRow(['name', 'city', 'tier'], { city: 'Madrid' });\n    const compact = presentGridFilterRow(['name', 'city', 'tier'], { city: 'Madrid' }, 'compact');\n    const pairs: [string, string][] = [\n      ['Full inputs', full.cells.filter((c) => c.showInput).map((c) => c.id).join(', ')],\n      ['Compact inputs', compact.cells.filter((c) => c.showInput).map((c) => c.id).join(', ')],\n      ['Summary', compact.summary],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Compact filter-row presentation\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F48',
  title: 'Compact filter-row presentation',
  description:
    'The filter row can collapse to show only columns with active filters.',
  expectedBehavior: 'Compact mode shows inputs only where a filter is set.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'presentGridFilterRow',
      description:
        'Compact filter row: collapsed by default shows only a filled-state dot per column.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const full = presentGridFilterRow(['name', 'city', 'tier'], {
      city: 'Madrid',
    });
    const compact = presentGridFilterRow(
      ['name', 'city', 'tier'],
      { city: 'Madrid' },
      'compact',
    );
    const pairs: [string, string][] = [
      [
        'Full inputs',
        full.cells
          .filter((c) => c.showInput)
          .map((c) => c.id)
          .join(', '),
      ],
      [
        'Compact inputs',
        compact.cells
          .filter((c) => c.showInput)
          .map((c) => c.id)
          .join(', '),
      ],
      ['Summary', compact.summary],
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
      label: 'Compact filter-row presentation',
    });
    void demo;
  },
} satisfies Example;
