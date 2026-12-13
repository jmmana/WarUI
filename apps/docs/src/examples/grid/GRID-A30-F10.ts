import { mountGridDemo } from './_demo/index.js';
import { createGridDebugStats } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridDebugStats } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const stats = createGridDebugStats();\n    ['row', 'row', 'row', 'cell', 'header'].forEach((c) => stats.recordRender(c, 1.5));\n    const s = stats.getRenderStats();\n    const pairs: [string, string][] = [\n      ['Total renders', String(s.total)],\n      ['Hot components', s.hot.map((h) => `${h.id}:${h.count}`).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Debug overlay statistics\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F10',
  title: 'Debug overlay statistics',
  description:
    'Render counts per component feed the overlay and highlight hot spots.',
  expectedBehavior: 'The most re-rendered component ranks first.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridDebugStats',
      description: 'Render statistics collector behind the debug overlay.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const stats = createGridDebugStats();
    ['row', 'row', 'row', 'cell', 'header'].forEach((c) =>
      stats.recordRender(c, 1.5),
    );
    const s = stats.getRenderStats();
    const pairs: [string, string][] = [
      ['Total renders', String(s.total)],
      ['Hot components', s.hot.map((h) => `${h.id}:${h.count}`).join(', ')],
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
      label: 'Debug overlay statistics',
    });
    void demo;
  },
} satisfies Example;
