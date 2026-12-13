import { mountGridDemo } from './_demo/index.js';
import { GridRowHeights } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridRowHeights } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rh = new GridRowHeights(10000, (i) => (i % 5 === 0 ? 60 : 30));\n    const off = rh.getRowOffset(1234);\n    const pairs: [string, string][] = [\n      ['Offset of row 1234', String(off)],\n      ['Row at that offset', String(rh.getRowAtOffset(off))],\n      ['Callback calls', String(rh.calls)],\n      ['Total height', String(rh.totalHeight)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Variable row heights via callback\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F06',
  title: 'Variable row heights via callback',
  description: 'Heights come from a callback, evaluated lazily and cached.',
  expectedBehavior:
    'Offsets and lookups agree; only touched rows are measured.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridRowHeights',
      description: 'Lazy cached variable row heights with prefix-sum offsets.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rh = new GridRowHeights(10000, (i) => (i % 5 === 0 ? 60 : 30));
    const off = rh.getRowOffset(1234);
    const pairs: [string, string][] = [
      ['Offset of row 1234', String(off)],
      ['Row at that offset', String(rh.getRowAtOffset(off))],
      ['Callback calls', String(rh.calls)],
      ['Total height', String(rh.totalHeight)],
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
      label: 'Variable row heights via callback',
    });
    void demo;
  },
} satisfies Example;
