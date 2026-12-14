import { mountGridDemo } from './_demo/index.js';
import { createGridDerivedTables } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridDerivedTables } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const base = [1, 2, 3, 4];\n    const d = createGridDerivedTables();\n    const big = d.promoteView('orders', 'big-orders', () => base.filter((n) => n > 2));\n    const huge = d.promoteView('big-orders', 'huge-orders', () => big.rows.filter((n) => n > 3));\n    base.push(5);\n    big.refresh();\n    huge.refresh();\n    const pairs: [string, string][] = [\n      ['Derivation chain', d.getDerivationChain('huge-orders').join(' > ')],\n      ['Rows after refresh', huge.rows.join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Derived live tables\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-X-F02',
  title: 'Derived live tables',
  description:
    'A view result promotes to a named table that remembers where it came from.',
  expectedBehavior: 'The chain lists each source and refresh follows the data.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridDerivedTables',
      description:
        'Promotes a view result to a named live table and tracks the derivation chain.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const base = [1, 2, 3, 4];
    const d = createGridDerivedTables();
    const big = d.promoteView('orders', 'big-orders', () =>
      base.filter((n) => n > 2),
    );
    const huge = d.promoteView('big-orders', 'huge-orders', () =>
      big.rows.filter((n) => n > 3),
    );
    base.push(5);
    big.refresh();
    huge.refresh();
    const pairs: [string, string][] = [
      ['Derivation chain', d.getDerivationChain('huge-orders').join(' > ')],
      ['Rows after refresh', huge.rows.join(', ')],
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
      label: 'Derived live tables',
    });
    void demo;
  },
} satisfies Example;
