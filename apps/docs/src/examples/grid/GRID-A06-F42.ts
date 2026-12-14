import { mountGridDemo } from './_demo/index.js';
import {
  gridMeasurementSignature,
  gridTakeViewportSnapshot,
  gridRestoreViewport,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridMeasurementSignature, gridTakeViewportSnapshot, gridRestoreViewport } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const sig = gridMeasurementSignature(800, 'inter', 'compact');\n    const snap = gridTakeViewportSnapshot('r5', 12, sig, { r5: 64 });\n    const keys = ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'];\n    const same = gridRestoreViewport(snap, sig, keys, keys);\n    const narrow = gridRestoreViewport(snap, gridMeasurementSignature(600, 'inter', 'compact'), keys, keys);\n    const gone = gridRestoreViewport(snap, sig, ['r1', 'r2', 'r3', 'r6'], keys);\n    const pairs: [string, string][] = [\n      ['Same width', same.anchorKey + ' +' + same.anchorDelta + 'px, heights ' + Object.keys(same.heights).length],\n      ['Width changed', narrow.anchorKey + ', heights ' + Object.keys(narrow.heights).length],\n      ['Anchor r5 deleted', String(gone.anchorKey)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Measured-height restoration\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F42',
  title: 'Measured-height restoration',
  description:
    'A snapshot restores the anchor and heights, or degrades gracefully.',
  expectedBehavior:
    'Same width restores; new width drops heights; a deleted anchor picks a neighbour.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridMeasurementSignature',
      description: 'Signature of everything that invalidates measured heights.',
    },
    {
      kind: 'Function',
      name: 'gridTakeViewportSnapshot',
      description: 'gridTakeViewportSnapshot',
    },
    {
      kind: 'Function',
      name: 'gridRestoreViewport',
      description:
        'Restore: reuse heights only when the signature matches; pick the nearest surviving anchor if the key vanished.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const sig = gridMeasurementSignature(800, 'inter', 'compact');
    const snap = gridTakeViewportSnapshot('r5', 12, sig, { r5: 64 });
    const keys = ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'];
    const same = gridRestoreViewport(snap, sig, keys, keys);
    const narrow = gridRestoreViewport(
      snap,
      gridMeasurementSignature(600, 'inter', 'compact'),
      keys,
      keys,
    );
    const gone = gridRestoreViewport(snap, sig, ['r1', 'r2', 'r3', 'r6'], keys);
    const pairs: [string, string][] = [
      [
        'Same width',
        same.anchorKey +
          ' +' +
          same.anchorDelta +
          'px, heights ' +
          Object.keys(same.heights).length,
      ],
      [
        'Width changed',
        narrow.anchorKey + ', heights ' + Object.keys(narrow.heights).length,
      ],
      ['Anchor r5 deleted', String(gone.anchorKey)],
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
      label: 'Measured-height restoration',
    });
    void demo;
  },
} satisfies Example;
