import { mountGridDemo } from './_demo/index.js';
import {
  computeGridRowSpans,
  getGridSpanAnchor,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, computeGridRowSpans, getGridSpanAnchor } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows: (string | null)[] = ['EU', 'EU', 'US', null, 'EU'];\n    const strict = computeGridRowSpans(rows, (a, b) => a === b);\n    const loose = computeGridRowSpans(rows, (a, b) => a === b, true, (r) => r === null);\n    const pairs: [string, string][] = [\n      ['Strict spans', strict.map((s) => `${s.anchor}x${s.span}`).join(', ')],\n      ['With null spans', loose.map((s) => `${s.anchor}x${s.span}`).join(', ')],\n      ['Anchor of row 3', String(getGridSpanAnchor(loose, 3))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Predicate-based row spanning\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F60',
  title: 'Predicate-based row spanning',
  description:
    'Consecutive rows merge by a predicate, optionally absorbing empty cells.',
  expectedBehavior: 'Equal neighbours merge and nulls can join.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'computeGridRowSpans',
      description:
        'Computes row spans for a column: consecutive rows merge when canSpan(prev, next) is true; null spans are optional.',
    },
    {
      kind: 'Function',
      name: 'getGridSpanAnchor',
      description: 'Anchor row index of a given row.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows: (string | null)[] = ['EU', 'EU', 'US', null, 'EU'];
    const strict = computeGridRowSpans(rows, (a, b) => a === b);
    const loose = computeGridRowSpans(
      rows,
      (a, b) => a === b,
      true,
      (r) => r === null,
    );
    const pairs: [string, string][] = [
      ['Strict spans', strict.map((s) => `${s.anchor}x${s.span}`).join(', ')],
      ['With null spans', loose.map((s) => `${s.anchor}x${s.span}`).join(', ')],
      ['Anchor of row 3', String(getGridSpanAnchor(loose, 3))],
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
      label: 'Predicate-based row spanning',
    });
    void demo;
  },
} satisfies Example;
