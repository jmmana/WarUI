import { mountGridDemo } from './_demo/index.js';
import { getGridFacets } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, getGridFacets } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = [{ status: 'open', qty: 2 }, { status: 'open', qty: 5 }, { status: 'closed', qty: 3 }];\n    const status = getGridFacets(rows, 'status');\n    const qty = getGridFacets(rows, 'qty');\n    const pairs: [string, string][] = [\n      ['Status facets', status.counts.map((c) => `${c.value}:${c.count}`).join(', ')],\n      ['Qty summary', qty.summary ? `min ${qty.summary.min}, max ${qty.summary.max}, avg ${qty.summary.avg.toFixed(2)}` : 'n/a'],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Facet counts and summaries\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F42',
  title: 'Facet counts and summaries',
  description: 'Each value shows how many rows have it plus numeric summaries.',
  expectedBehavior:
    'Counts sort by frequency and numbers get min, max and average.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'getGridFacets',
      description:
        'Facet counts per value plus numeric summaries over a column, for the current row subset.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { status: 'open', qty: 2 },
      { status: 'open', qty: 5 },
      { status: 'closed', qty: 3 },
    ];
    const status = getGridFacets(rows, 'status');
    const qty = getGridFacets(rows, 'qty');
    const pairs: [string, string][] = [
      [
        'Status facets',
        status.counts.map((c) => `${c.value}:${c.count}`).join(', '),
      ],
      [
        'Qty summary',
        qty.summary
          ? `min ${qty.summary.min}, max ${qty.summary.max}, avg ${qty.summary.avg.toFixed(2)}`
          : 'n/a',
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
      label: 'Facet counts and summaries',
    });
    void demo;
  },
} satisfies Example;
