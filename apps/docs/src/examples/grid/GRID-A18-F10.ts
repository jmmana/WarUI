import { mountGridDemo } from './_demo/index.js';
import {
  gridPivotCellSourceRows,
  gridPivotDrillDown,
  gridPivotDrillClose,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridPivotCellSourceRows, gridPivotDrillDown, gridPivotDrillClose } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = [{ r: 'N', c: 'a', v: 1 }, { r: 'N', c: 'b', v: 2 }, { r: 'S', c: 'a', v: 3 }];\nconst cfg = { rowFields: ['r'], colFields: ['c'] };\nconst cell = gridPivotDrillDown(rows, cfg, ['N'], ['a'], 'v', () => undefined);\nconst cancelled = gridPivotDrillDown(rows, cfg, ['N'], ['a'], 'v', (p) => { p.cancelled = true; });\n    const pairs: [string, string][] = [\n      ['Cell N/a rows', JSON.stringify(cell.payload.rows)],\n      ['Payload', JSON.stringify({ keyPath: cell.payload.keyPath, valueField: cell.payload.valueField, rowCount: cell.payload.rowCount })],\n      ['Grand total (maxRows 2)', String(gridPivotCellSourceRows(rows, cfg, [], [], () => true, { maxRows: 2 }).length) + ' rows'],\n      ['Handler cancels UI', 'opened = ' + String(cancelled.opened)],\n      ['Focus after close', gridPivotDrillClose('C4').focus],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Drill-Down to Underlying Rows\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F10',
  title: 'Drill-Down to Underlying Rows',
  description:
    'Double clicking a pivot cell lists its underlying leaf rows; grand totals return all filtered rows up to maxRows.',
  expectedBehavior:
    'The payload reports key path, value field and row count, and the handler can cancel the default UI.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridPivotCellSourceRows',
      description:
        'Underlying rows of a cell: leaf rows matching all row and column keys, after source filters; grand total returns all rows up to maxRows.',
    },
    {
      kind: 'Function',
      name: 'gridPivotDrillDown',
      description: 'Drill-down payload; a handler may cancel the default UI.',
    },
    {
      kind: 'Function',
      name: 'gridPivotDrillClose',
      description: 'Closing returns focus to the originating cell.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { r: 'N', c: 'a', v: 1 },
      { r: 'N', c: 'b', v: 2 },
      { r: 'S', c: 'a', v: 3 },
    ];
    const cfg = { rowFields: ['r'], colFields: ['c'] };
    const cell = gridPivotDrillDown(
      rows,
      cfg,
      ['N'],
      ['a'],
      'v',
      () => undefined,
    );
    const cancelled = gridPivotDrillDown(rows, cfg, ['N'], ['a'], 'v', (p) => {
      p.cancelled = true;
    });
    const pairs: [string, string][] = [
      ['Cell N/a rows', JSON.stringify(cell.payload.rows)],
      [
        'Payload',
        JSON.stringify({
          keyPath: cell.payload.keyPath,
          valueField: cell.payload.valueField,
          rowCount: cell.payload.rowCount,
        }),
      ],
      [
        'Grand total (maxRows 2)',
        String(
          gridPivotCellSourceRows(rows, cfg, [], [], () => true, { maxRows: 2 })
            .length,
        ) + ' rows',
      ],
      ['Handler cancels UI', 'opened = ' + String(cancelled.opened)],
      ['Focus after close', gridPivotDrillClose('C4').focus],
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
      label: 'Drill-Down to Underlying Rows',
    });
    void demo;
  },
} satisfies Example;
