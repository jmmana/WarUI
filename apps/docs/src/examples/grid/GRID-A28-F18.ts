import { mountGridDemo } from './_demo/index.js';
import {
  visibleIdsEquivalent,
  canPublishHeadline,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, visibleIdsEquivalent, canPublishHeadline } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const checklist = [\n      { operation: 'sort (stable)', confirmed: true },\n      { operation: 'filter (same match set)', confirmed: false },\n    ];\n    const verdict = canPublishHeadline(checklist, visibleIdsEquivalent(['1', '2'], ['1', '2']));\n    const pairs: [string, string][] = [\n      ['Publishable', String(verdict.ok)],\n      ['Blockers', verdict.blockers.join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Equivalent-workload cross-reference comparison\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A28-F18',
  title: 'Equivalent-workload cross-reference comparison',
  description:
    'A headline comparison needs every equivalence checklist item and identical visible row ids.',
  expectedBehavior: 'An unconfirmed filter item blocks the headline.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'visibleIdsEquivalent',
      description:
        'Output equivalence: both libraries show the same visible row ids in the same order.',
    },
    {
      kind: 'Function',
      name: 'canPublishHeadline',
      description:
        'A headline claim is publishable only when every checklist item passes.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const checklist = [
      { operation: 'sort (stable)', confirmed: true },
      { operation: 'filter (same match set)', confirmed: false },
    ];
    const verdict = canPublishHeadline(
      checklist,
      visibleIdsEquivalent(['1', '2'], ['1', '2']),
    );
    const pairs: [string, string][] = [
      ['Publishable', String(verdict.ok)],
      ['Blockers', verdict.blockers.join(', ')],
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
      label: 'Equivalent-workload cross-reference comparison',
    });
    void demo;
  },
} satisfies Example;
