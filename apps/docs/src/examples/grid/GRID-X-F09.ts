import { mountGridDemo } from './_demo/index.js';
import { createGridCollaboration } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridCollaboration } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const c = createGridCollaboration();\n    const first = c.receive({ rowId: 'r1', field: 'qty', value: 5, user: 'ana', baseVersion: 0 });\n    const stale = c.receive({ rowId: 'r1', field: 'qty', value: 9, user: 'bob', baseVersion: 0 });\n    const review = createGridCollaboration({ reviewMode: true });\n    const held = review.receive({ rowId: 'r1', field: 'qty', value: 7, user: 'ana', baseVersion: 0 });\n    const pairs: [string, string][] = [\n      ['First write', first],\n      ['Stale write', stale],\n      ['Value', String(c.getValue('r1', 'qty'))],\n      ['Review mode', `${held}, pending ${review.pendingCount}`],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Real-time collaborative editing\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-X-F09',
  title: 'Real-time collaborative editing',
  description:
    'Remote changes apply by version, conflicts are reported and review mode holds changes.',
  expectedBehavior: 'A stale write conflicts and review mode keeps it pending.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridCollaboration',
      description:
        'Last-writer-wins collaboration with version conflicts, review mode and a canApply gate.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = createGridCollaboration();
    const first = c.receive({
      rowId: 'r1',
      field: 'qty',
      value: 5,
      user: 'ana',
      baseVersion: 0,
    });
    const stale = c.receive({
      rowId: 'r1',
      field: 'qty',
      value: 9,
      user: 'bob',
      baseVersion: 0,
    });
    const review = createGridCollaboration({ reviewMode: true });
    const held = review.receive({
      rowId: 'r1',
      field: 'qty',
      value: 7,
      user: 'ana',
      baseVersion: 0,
    });
    const pairs: [string, string][] = [
      ['First write', first],
      ['Stale write', stale],
      ['Value', String(c.getValue('r1', 'qty'))],
      ['Review mode', `${held}, pending ${review.pendingCount}`],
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
      label: 'Real-time collaborative editing',
    });
    void demo;
  },
} satisfies Example;
