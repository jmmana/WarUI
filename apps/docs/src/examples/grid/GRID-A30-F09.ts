import { mountGridDemo } from './_demo/index.js';
import { createGridDevWarnings } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridDevWarnings } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const w = createGridDevWarnings({ suppress: ['WG-2'] });\n    const r = [w.warn('WG-1', 'Missing getRowId'), w.warn('WG-1', 'Missing getRowId'), w.warn('WG-2', 'ignored')];\n    const pairs: [string, string][] = [\n      ['Results', r.join(', ')],\n      ['Emitted', w.emitted.map((x) => x.code).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Dev-mode warnings\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F09',
  title: 'Dev-mode warnings',
  description: 'Warnings carry codes, are de-duplicated and can be suppressed.',
  expectedBehavior: 'Duplicates and suppressed codes are not emitted.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridDevWarnings',
      description:
        'Dev-mode warning channel with levels, suppression and de-duplication.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const w = createGridDevWarnings({ suppress: ['WG-2'] });
    const r = [
      w.warn('WG-1', 'Missing getRowId'),
      w.warn('WG-1', 'Missing getRowId'),
      w.warn('WG-2', 'ignored'),
    ];
    const pairs: [string, string][] = [
      ['Results', r.join(', ')],
      ['Emitted', w.emitted.map((x) => x.code).join(', ')],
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
      label: 'Dev-mode warnings',
    });
    void demo;
  },
} satisfies Example;
