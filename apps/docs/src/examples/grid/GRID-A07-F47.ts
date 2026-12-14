import { mountGridDemo } from './_demo/index.js';
import { createGridCategoryPalette } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridCategoryPalette } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const p = createGridCategoryPalette(['slot-1', 'slot-2', 'slot-3']);\n    const first = ['Open', 'Closed', 'Open'].map((k) => p.getColor(k));\n    const pairs: [string, string][] = [\n      ['Open / Closed / Open', first.join(', ')],\n      ['Other scope', p.getColor('Closed', 'other')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Stable category colors\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F47',
  title: 'Stable category colors',
  description: 'Each category keeps its palette slot regardless of row order.',
  expectedBehavior:
    'The same key returns the same slot and scopes are independent.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridCategoryPalette',
      description:
        'Stable category colours: the same key always maps to the same palette slot within a scope.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const p = createGridCategoryPalette(['slot-1', 'slot-2', 'slot-3']);
    const first = ['Open', 'Closed', 'Open'].map((k) => p.getColor(k));
    const pairs: [string, string][] = [
      ['Open / Closed / Open', first.join(', ')],
      ['Other scope', p.getColor('Closed', 'other')],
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
      label: 'Stable category colors',
    });
    void demo;
  },
} satisfies Example;
