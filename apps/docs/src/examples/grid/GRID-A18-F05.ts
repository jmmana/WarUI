import { mountGridDemo } from './_demo/index.js';
import { gridPivotWithTotals } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridPivotWithTotals } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = [\n  { region: 'North', city: 'Lima', v: 10 }, { region: 'North', city: 'Cusco', v: 20 }, { region: 'South', city: 'Puno', v: 5 },\n];\nconst val = { field: 'v', aggFunc: 'sum' };\nconst bottom = gridPivotWithTotals(rows, ['region', 'city'], val);\nconst top = gridPivotWithTotals(rows, ['region', 'city'], val, { position: 'top', label: 'Grand total' });\nconst filtered = gridPivotWithTotals(rows.filter((r) => r.region === 'North'), ['region', 'city'], val);\n    const pairs: [string, string][] = [\n      ['Bottom order', bottom.map((r) => r.rowType + ':' + r.label + '=' + r.value).join(' | ')],\n      ['Top order', top.map((r) => r.rowType + ':' + r.label + '=' + r.value).join(' | ')],\n      ['Grand total (filtered to North)', String(filtered.at(-1)?.value)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Pivot Totals and Subtotals\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F05',
  title: 'Pivot Totals and Subtotals',
  description:
    'Pivot rows get subtotals for non-leaf levels and a grand total that can be moved to the top without changing values.',
  expectedBehavior:
    'Total rows have a total row type and the grand total respects the filter.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridPivotWithTotals',
      description:
        'Rows with subtotals for non-leaf levels and a grand total; the position moves them without changing values.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { region: 'North', city: 'Lima', v: 10 },
      { region: 'North', city: 'Cusco', v: 20 },
      { region: 'South', city: 'Puno', v: 5 },
    ];
    const val = { field: 'v', aggFunc: 'sum' };
    const bottom = gridPivotWithTotals(rows, ['region', 'city'], val);
    const top = gridPivotWithTotals(rows, ['region', 'city'], val, {
      position: 'top',
      label: 'Grand total',
    });
    const filtered = gridPivotWithTotals(
      rows.filter((r) => r.region === 'North'),
      ['region', 'city'],
      val,
    );
    const pairs: [string, string][] = [
      [
        'Bottom order',
        bottom
          .map((r) => r.rowType + ':' + r.label + '=' + r.value)
          .join(' | '),
      ],
      [
        'Top order',
        top.map((r) => r.rowType + ':' + r.label + '=' + r.value).join(' | '),
      ],
      ['Grand total (filtered to North)', String(filtered.at(-1)?.value)],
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
      label: 'Pivot Totals and Subtotals',
    });
    void demo;
  },
} satisfies Example;
