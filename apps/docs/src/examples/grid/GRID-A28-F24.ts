import { mountGridDemo } from './_demo/index.js';
import { createGridValueCache } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridValueCache } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const cache = createGridValueCache('rowChange');\n    for (let i = 0; i < 5; i++) cache.get('r1', 'total', () => 10 * 2);\n    const afterReads = cache.computed;\n    cache.onRowChange('r1');\n    cache.get('r1', 'total', () => 10 * 2);\n    const pairs: [string, string][] = [\n      ['Computations after 5 reads', String(afterReads)],\n      ['After row change and read', String(cache.computed)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Value getter result cache\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A28-F24',
  title: 'Value getter result cache',
  description:
    'With the cache on, each getter runs once per row and column until an expiry mode clears it.',
  expectedBehavior:
    'Repeated reads compute once and a row change recomputes only that row.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridValueCache',
      description:
        'Cache for value getters: at most one computation per row and column until expiry.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const cache = createGridValueCache('rowChange');
    for (let i = 0; i < 5; i++) cache.get('r1', 'total', () => 10 * 2);
    const afterReads = cache.computed;
    cache.onRowChange('r1');
    cache.get('r1', 'total', () => 10 * 2);
    const pairs: [string, string][] = [
      ['Computations after 5 reads', String(afterReads)],
      ['After row change and read', String(cache.computed)],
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
      label: 'Value getter result cache',
    });
    void demo;
  },
} satisfies Example;
