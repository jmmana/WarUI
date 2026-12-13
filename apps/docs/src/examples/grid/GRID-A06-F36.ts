import { mountGridDemo } from './_demo/index.js';
import {
  gridActiveCheckpoint,
  GridCheckpointTracker,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridActiveCheckpoint, GridCheckpointTracker } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = [{ id: 'A', top: 0, isCheckpoint: true }, { id: 'B', top: 300, isCheckpoint: true }, { id: 'C', top: 600, isCheckpoint: true }];\n    const at = (y: number) => gridActiveCheckpoint(rows, y) ?? 'none';\n    const t = new GridCheckpointTracker();\n    t.update(rows, 650);\n    t.removeActive(rows);\n    const pairs: [string, string][] = [\n      ['scrollTop 100', at(100)],\n      ['scrollTop 299', at(299)],\n      ['scrollTop 300', at(300)],\n      ['scrollTop 650', at(650)],\n      ['After deleting C', t.active ?? 'none'],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Sticky checkpoint rows\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F36',
  title: 'Sticky checkpoint rows',
  description:
    'The current section marker stays pinned until the next one reaches the band.',
  expectedBehavior:
    'Scrolling swaps A, B, C in order; deleting C falls back to B.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridActiveCheckpoint',
      description:
        'Active sticky checkpoint: the last checkpoint at or above the band, until its successor reaches the band.',
    },
    {
      kind: 'Function',
      name: 'GridCheckpointTracker',
      description:
        'Tracks changes and reports them; deleting the active marker selects the nearest preceding valid one.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { id: 'A', top: 0, isCheckpoint: true },
      { id: 'B', top: 300, isCheckpoint: true },
      { id: 'C', top: 600, isCheckpoint: true },
    ];
    const at = (y: number) => gridActiveCheckpoint(rows, y) ?? 'none';
    const t = new GridCheckpointTracker();
    t.update(rows, 650);
    t.removeActive(rows);
    const pairs: [string, string][] = [
      ['scrollTop 100', at(100)],
      ['scrollTop 299', at(299)],
      ['scrollTop 300', at(300)],
      ['scrollTop 650', at(650)],
      ['After deleting C', t.active ?? 'none'],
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
      label: 'Sticky checkpoint rows',
    });
    void demo;
  },
} satisfies Example;
