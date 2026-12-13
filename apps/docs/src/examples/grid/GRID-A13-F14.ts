import { mountGridDemo } from './_demo/index.js';
import {
  resolveStructuredFieldReference,
  expandStructuredFormula,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, resolveStructuredFieldReference, expandStructuredFormula } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = [\n      { qty: 2, price: 5 },\n      { qty: 3, price: 10 },\n    ];\n    const pairs: [string, string][] = [\n      ['=[@qty]*[@price] (row 2)', expandStructuredFormula('=[@qty]*[@price]', rows[1] ?? {}, rows)],\n      ['[#Totals.price]', String(resolveStructuredFieldReference('[#Totals.price]', rows[0] ?? {}, rows))],\n      ['[@missing]', String(resolveStructuredFieldReference('[@missing]', rows[0] ?? {}, rows))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Structured column references\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F14',
  title: 'Structured column references',
  description:
    'Formulas can refer to fields by name for the current row, a whole column or the totals row.',
  expectedBehavior:
    'Row references resolve to numbers and a missing field gives a reference error.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'resolveStructuredFieldReference',
      description:
        'Resolves [@field], [field] and [#Totals] references against a row and the column totals.',
    },
    {
      kind: 'Function',
      name: 'expandStructuredFormula',
      description:
        'Expands structured references inside a formula to numeric literals for the row.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { qty: 2, price: 5 },
      { qty: 3, price: 10 },
    ];
    const pairs: [string, string][] = [
      [
        '=[@qty]*[@price] (row 2)',
        expandStructuredFormula('=[@qty]*[@price]', rows[1] ?? {}, rows),
      ],
      [
        '[#Totals.price]',
        String(
          resolveStructuredFieldReference(
            '[#Totals.price]',
            rows[0] ?? {},
            rows,
          ),
        ),
      ],
      [
        '[@missing]',
        String(
          resolveStructuredFieldReference('[@missing]', rows[0] ?? {}, rows),
        ),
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
      label: 'Structured column references',
    });
    void demo;
  },
} satisfies Example;
