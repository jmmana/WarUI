import { mountGridDemo } from './_demo/index.js';
import { convertGridSheet, isGridCellInSheet } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, convertGridSheet, isGridCellInSheet } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const bound = { id: 'sales', kind: 'bound' as const, dataSource: 'orders', size: { rows: 100, columns: 26 } };\n    const frozen = convertGridSheet(bound, 'unbound', { A1: 'Total', B1: 42 });\n    const pairs: [string, string][] = [\n      ['Kind after conversion', frozen.kind],\n      ['Frozen cells', JSON.stringify(frozen.cells)],\n      ['Z100 inside', String(isGridCellInSheet(frozen, 'Z100'))],\n      ['AA1 inside', String(isGridCellInSheet(frozen, 'AA1'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Bound and unbound sheets\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-X-F16',
  title: 'Bound and unbound sheets',
  description:
    'A bound sheet reads a data source and converts to an unbound sheet with fixed cells.',
  expectedBehavior:
    'Converting freezes the values and addresses check against the sheet size.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'convertGridSheet',
      description:
        'Converts a bound sheet to unbound by freezing its current values; unbound sheets keep a fixed size.',
    },
    {
      kind: 'Function',
      name: 'isGridCellInSheet',
      description:
        'Whether a cell address like B3 fits inside an unbound sheet.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const bound = {
      id: 'sales',
      kind: 'bound' as const,
      dataSource: 'orders',
      size: { rows: 100, columns: 26 },
    };
    const frozen = convertGridSheet(bound, 'unbound', { A1: 'Total', B1: 42 });
    const pairs: [string, string][] = [
      ['Kind after conversion', frozen.kind],
      ['Frozen cells', JSON.stringify(frozen.cells)],
      ['Z100 inside', String(isGridCellInSheet(frozen, 'Z100'))],
      ['AA1 inside', String(isGridCellInSheet(frozen, 'AA1'))],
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
      label: 'Bound and unbound sheets',
    });
    void demo;
  },
} satisfies Example;
