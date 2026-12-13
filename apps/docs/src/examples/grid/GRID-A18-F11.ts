import { mountGridDemo } from './_demo/index.js';
import { GridLivePivot } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridLivePivot } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = [{ region: 'North', v: 10 }, { region: 'South', v: 5 }];\nconst pivot = new GridLivePivot(rows, 'region', 'v');\npivot.applyTransaction({ add: [{ region: 'North', v: 7 }] });\npivot.applyTransaction({ add: [{ region: 'East', v: 4 }] });\npivot.applyTransaction({ remove: [rows[1] as { region: string; v: number }] });\npivot.flush();\n    const pairs: [string, string][] = [\n      ['Transactions applied', '3'],\n      ['Recomputes', String(pivot.recomputes.length) + ' (' + (pivot.recomputes[0]?.mode ?? '') + ', ' + String(pivot.recomputes[0]?.transactions) + ' coalesced)'],\n      ['Incremental result', JSON.stringify(pivot.result())],\n      ['Full recompute', JSON.stringify(pivot.fullResult())],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Live Data Updates in Pivot Mode\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F11',
  title: 'Live Data Updates in Pivot Mode',
  description:
    'Transactions inside a batch window coalesce into one incremental recompute that equals a full recompute.',
  expectedBehavior:
    'Three transactions produce one recompute and the incremental result equals the full result.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridLivePivot',
      description:
        'Incrementally maintained row-level sums that always equal a full recompute.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { region: 'North', v: 10 },
      { region: 'South', v: 5 },
    ];
    const pivot = new GridLivePivot(rows, 'region', 'v');
    pivot.applyTransaction({ add: [{ region: 'North', v: 7 }] });
    pivot.applyTransaction({ add: [{ region: 'East', v: 4 }] });
    pivot.applyTransaction({
      remove: [rows[1] as { region: string; v: number }],
    });
    pivot.flush();
    const pairs: [string, string][] = [
      ['Transactions applied', '3'],
      [
        'Recomputes',
        String(pivot.recomputes.length) +
          ' (' +
          (pivot.recomputes[0]?.mode ?? '') +
          ', ' +
          String(pivot.recomputes[0]?.transactions) +
          ' coalesced)',
      ],
      ['Incremental result', JSON.stringify(pivot.result())],
      ['Full recompute', JSON.stringify(pivot.fullResult())],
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
      label: 'Live Data Updates in Pivot Mode',
    });
    void demo;
  },
} satisfies Example;
