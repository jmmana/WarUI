import { mountGridDemo } from './_demo/index.js';
import {
  defineGridTypedColumn,
  readGridTypedValue,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, defineGridTypedColumn, readGridTypedValue } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    interface Person { id: number; name: string }\n    const name = defineGridTypedColumn<Person, string>({ id: 'name', field: 'name' });\n    const double = defineGridTypedColumn<Person, number>({ id: 'x2', valueGetter: (r) => r.id * 2 });\n    const row: Person = { id: 21, name: 'Ada' };\n    const pairs: [string, string][] = [\n      ['Field column', String(readGridTypedValue(name, row))],\n      ['Getter column', String(readGridTypedValue(double, row))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Generic row typings\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F03',
  title: 'Generic row typings',
  description: 'Columns carry the row and value types through getters.',
  expectedBehavior: 'Typed columns read the expected values.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'defineGridTypedColumn',
      description:
        'Defines a column with the value type inferred from its getter, keeping row typing end to end.',
    },
    {
      kind: 'Function',
      name: 'readGridTypedValue',
      description: 'Reads a column value from a typed row.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    interface Person {
      id: number;
      name: string;
    }
    const name = defineGridTypedColumn<Person, string>({
      id: 'name',
      field: 'name',
    });
    const double = defineGridTypedColumn<Person, number>({
      id: 'x2',
      valueGetter: (r) => r.id * 2,
    });
    const row: Person = { id: 21, name: 'Ada' };
    const pairs: [string, string][] = [
      ['Field column', String(readGridTypedValue(name, row))],
      ['Getter column', String(readGridTypedValue(double, row))],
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
      label: 'Generic row typings',
    });
    void demo;
  },
} satisfies Example;
