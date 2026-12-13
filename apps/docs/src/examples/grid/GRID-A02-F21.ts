import { mountGridDemo } from './_demo/index.js';
import {
  gridDefineTypedColumns,
  gridGetByPath,
  gridTypedPathMaxDepth,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridDefineTypedColumns, gridGetByPath, gridTypedPathMaxDepth } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\ninterface Row { id: number; name: string; address: { city: string; geo: { lat: number } } }\nconst columns = gridDefineTypedColumns<Row>({ field: 'name', header: 'Name' }, { field: 'address.city' }, { field: 'address.geo.lat' });\nconst row: Row = { id: 1, name: 'Ana', address: { city: 'Lima', geo: { lat: -12.04 } } };\n    const pairs: [string, string][] = [\n      ['Typed columns', columns.map((c) => c.field).join(', ')],\n      ['Values', columns.map((c) => String(gridGetByPath(row, c.field))).join(', ')],\n      ['Max documented depth', String(gridTypedPathMaxDepth)],\n      ['Invalid key \"nope\"', 'rejected by the compiler (@ts-expect-error in the type test)'],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"End-to-End Generic Row Typing\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F21',
  title: 'End-to-End Generic Row Typing',
  description:
    'Column field keys are typed from the row type including nested paths, so invalid keys fail at compile time.',
  expectedBehavior:
    'Nested paths resolve against the row at runtime and the type check rejects unknown keys.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridDefineTypedColumns',
      description:
        'Defines columns whose field keys are checked at compile time.',
    },
    {
      kind: 'Function',
      name: 'gridGetByPath',
      description: 'Reads a typed path from a row at runtime.',
    },
    {
      kind: 'Function',
      name: 'gridTypedPathMaxDepth',
      description: 'gridTypedPathMaxDepth',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    interface Row {
      id: number;
      name: string;
      address: { city: string; geo: { lat: number } };
    }
    const columns = gridDefineTypedColumns<Row>(
      { field: 'name', header: 'Name' },
      { field: 'address.city' },
      { field: 'address.geo.lat' },
    );
    const row: Row = {
      id: 1,
      name: 'Ana',
      address: { city: 'Lima', geo: { lat: -12.04 } },
    };
    const pairs: [string, string][] = [
      ['Typed columns', columns.map((c) => c.field).join(', ')],
      [
        'Values',
        columns.map((c) => String(gridGetByPath(row, c.field))).join(', '),
      ],
      ['Max documented depth', String(gridTypedPathMaxDepth)],
      [
        'Invalid key "nope"',
        'rejected by the compiler (@ts-expect-error in the type test)',
      ],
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
      label: 'End-to-End Generic Row Typing',
    });
    void demo;
  },
} satisfies Example;
