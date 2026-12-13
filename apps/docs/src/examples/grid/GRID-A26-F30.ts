import { mountGridDemo } from './_demo/index.js';
import { createEditGuard } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createEditGuard } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const guard = createEditGuard();\n    guard.beginEdit('r1', 'name');\n    const result = guard.applyRemoteChanges(\n      [\n        { rowId: 'r1', field: 'name', value: 'Remote' },\n        { rowId: 'r2', field: 'name', value: 'Other' },\n      ],\n      { policy: 'defer', apply: () => {} },\n    );\n    guard.recordStructural({ kind: 'row-add', id: 'r3', index: 0 });\n    const pairs: [string, string][] = [\n      ['Applied immediately', String(result.applied.length)],\n      ['Deferred for the open editor', String(result.deferred.length)],\n      ['Structural changes since 0', String(guard.getStructuralChanges(0).length)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Simultaneous-editing safeguards\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A26-F30',
  title: 'Simultaneous-editing safeguards',
  description:
    'Remote changes never overwrite a cell that the local user is editing unless the policy says so and structural changes replay in order.',
  expectedBehavior:
    'A remote change to the cell being edited follows the defer, overwrite or prompt policy.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createEditGuard',
      description:
        'Creates a guard with applyRemoteChanges, beginEdit, endEdit and structural change replay.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const guard = createEditGuard();
    guard.beginEdit('r1', 'name');
    const result = guard.applyRemoteChanges(
      [
        { rowId: 'r1', field: 'name', value: 'Remote' },
        { rowId: 'r2', field: 'name', value: 'Other' },
      ],
      { policy: 'defer', apply: () => {} },
    );
    guard.recordStructural({ kind: 'row-add', id: 'r3', index: 0 });
    const pairs: [string, string][] = [
      ['Applied immediately', String(result.applied.length)],
      ['Deferred for the open editor', String(result.deferred.length)],
      [
        'Structural changes since 0',
        String(guard.getStructuralChanges(0).length),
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
      label: 'Simultaneous-editing safeguards',
    });
    void demo;
  },
} satisfies Example;
