import { mountGridDemo } from './_demo/index.js';
import { createGridDeprecationRegistry } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridDeprecationRegistry } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const notices: string[] = [];\n    const reg = createGridDeprecationRegistry([{ code: 'WG-DEP-1', symbol: 'enableSorting', since: '1.1', removeIn: '2.0', replacement: 'sortable' }], (d) => notices.push(reg.message(d)));\n    reg.use('enableSorting');\n    reg.use('enableSorting');\n    const pairs: [string, string][] = [\n      ['Notices emitted', String(notices.length)],\n      ['Message', notices[0] ?? ''],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Deprecation registry\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F22',
  title: 'Deprecation registry',
  description:
    'Deprecated symbols warn once at runtime with replacement hints.',
  expectedBehavior: 'Repeated use of a deprecated symbol warns once.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridDeprecationRegistry',
      description:
        'Deprecation registry that warns once per symbol at runtime.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const notices: string[] = [];
    const reg = createGridDeprecationRegistry(
      [
        {
          code: 'WG-DEP-1',
          symbol: 'enableSorting',
          since: '1.1',
          removeIn: '2.0',
          replacement: 'sortable',
        },
      ],
      (d) => notices.push(reg.message(d)),
    );
    reg.use('enableSorting');
    reg.use('enableSorting');
    const pairs: [string, string][] = [
      ['Notices emitted', String(notices.length)],
      ['Message', notices[0] ?? ''],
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
      label: 'Deprecation registry',
    });
    void demo;
  },
} satisfies Example;
