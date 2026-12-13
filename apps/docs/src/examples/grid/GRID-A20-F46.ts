import { mountGridDemo } from './_demo/index.js';
import { exportArrow, importArrow, ArrowError } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, exportArrow, importArrow, ArrowError } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst source = [\n  { id: 1, price: 2.5, name: 'Ada', seen: new Date('2026-01-02T03:04:05Z') },\n  { id: 2, price: null, name: null, seen: null },\n];\nconst bytes = exportArrow({ columns: ['id', 'price', 'name', 'seen'], rows: source });\nconst table = importArrow(bytes);\nlet compressed = 'written';\ntry {\n  exportArrow({ columns: ['id'], rows: source, compression: 'zstd' });\n} catch (error) {\n  compressed = error instanceof ArrowError ? error.code : 'failed';\n}\nconst pairs: [string, string][] = [\n  ['Stream size', bytes.length + ' bytes'],\n  ['Column types', table.columns.map((c) => c.name + ':' + c.type).join(', ')],\n  ['Row 2 after import', JSON.stringify(table.rows[1])],\n  ['zstd compression', compressed],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Apache Arrow import and export\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A20-F46',
  title: 'Apache Arrow import and export',
  description:
    'Rows are written to and read from Arrow IPC streams with their types kept and no per-row text parsing.',
  expectedBehavior:
    'Types survive a round trip, null values are kept, and compressed streams or unsupported types are reported.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'exportArrow',
      description: 'Writes an Arrow IPC stream.',
    },
    {
      kind: 'Function',
      name: 'importArrow',
      description: 'Reads an Arrow IPC stream with optional column selection.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const source = [
      {
        id: 1,
        price: 2.5,
        name: 'Ada',
        seen: new Date('2026-01-02T03:04:05Z'),
      },
      { id: 2, price: null, name: null, seen: null },
    ];
    const bytes = exportArrow({
      columns: ['id', 'price', 'name', 'seen'],
      rows: source,
    });
    const table = importArrow(bytes);
    let compressed = 'written';
    try {
      exportArrow({ columns: ['id'], rows: source, compression: 'zstd' });
    } catch (error) {
      compressed = error instanceof ArrowError ? error.code : 'failed';
    }
    const pairs: [string, string][] = [
      ['Stream size', bytes.length + ' bytes'],
      [
        'Column types',
        table.columns.map((c) => c.name + ':' + c.type).join(', '),
      ],
      ['Row 2 after import', JSON.stringify(table.rows[1])],
      ['zstd compression', compressed],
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
      label: 'Apache Arrow import and export',
    });
    void demo;
  },
} satisfies Example;
