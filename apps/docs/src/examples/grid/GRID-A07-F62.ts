import { mountGridDemo } from './_demo/index.js';
import { generateGridSchemaColumns } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, generateGridSchemaColumns } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const schema = [{ name: 'id', type: 'number' }, { name: 'password', type: 'string' }, { name: 'owner', type: 'object', relation: { fields: [{ name: 'name', type: 'string' }] } }];\n    const cols = generateGridSchemaColumns(schema, { expandRelations: true, omit: ['password'] });\n    const pairs: [string, string][] = [\n      ['Columns', cols.map((c) => c.id).join(', ')],\n      ['Headers', cols.map((c) => c.header).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Schema-driven columns\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F62',
  title: 'Schema-driven columns',
  description:
    'Columns generate from a schema with relations expanded and fields omitted.',
  expectedBehavior: 'Related fields become dotted columns.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'generateGridSchemaColumns',
      description:
        'Generates columns from a schema, optionally expanding relations and omitting fields.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const schema = [
      { name: 'id', type: 'number' },
      { name: 'password', type: 'string' },
      {
        name: 'owner',
        type: 'object',
        relation: { fields: [{ name: 'name', type: 'string' }] },
      },
    ];
    const cols = generateGridSchemaColumns(schema, {
      expandRelations: true,
      omit: ['password'],
    });
    const pairs: [string, string][] = [
      ['Columns', cols.map((c) => c.id).join(', ')],
      ['Headers', cols.map((c) => c.header).join(', ')],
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
      label: 'Schema-driven columns',
    });
    void demo;
  },
} satisfies Example;
