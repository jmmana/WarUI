import { mountGridDemo } from './_demo/index.js';
import {
  parseGridFilterExpression,
  suggestGridExpressionFields,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, parseGridFilterExpression, suggestGridExpressionFields } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const r = parseGridFilterExpression('city=Madrid AND age>30 AND ???');\n    const pairs: [string, string][] = [\n      ['Clauses', r.clauses.map((c) => `${c.field} ${c.op} ${c.value}`).join('; ')],\n      ['Errors', r.errors.join('; ')],\n      ['Suggest \"c\"', suggestGridExpressionFields(['city', 'country', 'age'], 'c').join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Textual expression bar\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F52',
  title: 'Textual expression bar',
  description:
    'A typed expression becomes filter clauses with errors and field suggestions.',
  expectedBehavior: 'Valid parts parse and bad parts are reported.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'parseGridFilterExpression',
      description:
        "Parses 'city=Madrid AND age>30' into clauses; returns errors with positions for bad parts.",
    },
    {
      kind: 'Function',
      name: 'suggestGridExpressionFields',
      description: 'Suggests field names starting with the typed prefix.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const r = parseGridFilterExpression('city=Madrid AND age>30 AND ???');
    const pairs: [string, string][] = [
      [
        'Clauses',
        r.clauses.map((c) => `${c.field} ${c.op} ${c.value}`).join('; '),
      ],
      ['Errors', r.errors.join('; ')],
      [
        'Suggest "c"',
        suggestGridExpressionFields(['city', 'country', 'age'], 'c').join(', '),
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
      label: 'Textual expression bar',
    });
    void demo;
  },
} satisfies Example;
