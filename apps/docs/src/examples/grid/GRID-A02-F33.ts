import { mountGridDemo } from './_demo/index.js';
import { gridBindDataTable } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridBindDataTable } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const bound = gridBindDataTable({\n      columns: [{ name: 'Id', dataType: 'Int32' }, { name: 'Name', dataType: 'String' }],\n      rows: [\n        { state: 'Unchanged', values: [1, 'Ada'] },\n        { state: 'Deleted', values: [2, 'Gone'] },\n        { state: 'Added', values: [3, '<DBNull>'] },\n      ],\n    });\n    const pairs: [string, string][] = [\n      ['Column types', bound.columns.map((c) => c.type).join(', ')],\n      ['Row count', String(bound.rowData.length)],\n      ['DBNull cell', String(bound.rowData[1]?.['Name'])],\n    ];\nconst grid = document.createElement('war-grid');\ngrid.label = \"ADO.NET DataTable binding\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F33',
  title: 'ADO.NET DataTable binding',
  description: 'Columns and rows are rendered straight from a DataTable.',
  expectedBehavior: 'Deleted rows are skipped and DBNull becomes null.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridBindDataTable',
      description: 'Maps an ADO.NET style DataTable to grid columns and rows.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const bound = gridBindDataTable({
      columns: [
        { name: 'Id', dataType: 'Int32' },
        { name: 'Name', dataType: 'String' },
      ],
      rows: [
        { state: 'Unchanged', values: [1, 'Ada'] },
        { state: 'Deleted', values: [2, 'Gone'] },
        { state: 'Added', values: [3, '<DBNull>'] },
      ],
    });
    const pairs: [string, string][] = [
      ['Column types', bound.columns.map((c) => c.type).join(', ')],
      ['Row count', String(bound.rowData.length)],
      ['DBNull cell', String(bound.rowData[1]?.['Name'])],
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
      label: 'ADO.NET DataTable binding',
    });
    void demo;
  },
} satisfies Example;
