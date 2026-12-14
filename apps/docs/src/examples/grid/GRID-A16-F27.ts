import { mountGridDemo } from './_demo/index.js';
import {
  gridGroupedPerformance,
  gridGroupedPerformanceParity,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridGroupedPerformance, gridGroupedPerformanceParity } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = Array.from({ length: 50000 }, (_, i) => ({ a: i % 5, b: i % 7, c: i % 3 }));\nconst m = gridGroupedPerformance(rows, { levels: ['a', 'b', 'c'], viewportRows: 30, buffer: 5 });\n    const pairs: [string, string][] = [\n      ['Rows', String(m.rows)],\n      ['Leaf groups', String(m.groups)],\n      ['Rendered rows', String(m.renderedRows)],\n      ['Within budget', String(m.withinBudget)],\n      ['Worker parity', String(gridGroupedPerformanceParity(rows, { levels: ['a', 'b'] }))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Grouped performance at scale\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A16-F27',
  title: 'Grouped performance at scale',
  description:
    'Regrouping many rows by three levels is measured locally and only a window of rows is rendered.',
  expectedBehavior:
    'Metrics show the group count, a small rendered window and a budget check.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridGroupedPerformance',
      description:
        'Groups rows by the given levels and returns the number of leaf groups, measuring local-only metrics.',
    },
    {
      kind: 'Function',
      name: 'gridGroupedPerformanceParity',
      description:
        'Worker-mode result must equal main-thread mode: both call the same pure function.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = Array.from({ length: 50000 }, (_, i) => ({
      a: i % 5,
      b: i % 7,
      c: i % 3,
    }));
    const m = gridGroupedPerformance(rows, {
      levels: ['a', 'b', 'c'],
      viewportRows: 30,
      buffer: 5,
    });
    const pairs: [string, string][] = [
      ['Rows', String(m.rows)],
      ['Leaf groups', String(m.groups)],
      ['Rendered rows', String(m.renderedRows)],
      ['Within budget', String(m.withinBudget)],
      [
        'Worker parity',
        String(gridGroupedPerformanceParity(rows, { levels: ['a', 'b'] })),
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
      label: 'Grouped performance at scale',
    });
    void demo;
  },
} satisfies Example;
