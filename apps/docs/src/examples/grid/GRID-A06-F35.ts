import { mountGridDemo } from './_demo/index.js';
import { GridRenderGovernor } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridRenderGovernor } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const g = new GridRenderGovernor(10);\n    g.setVisible(false, 0);\n    for (let i = 1; i <= 40; i++) g.update(i, i * 5);\n    const hiddenPaints = g.paints;\n    g.setVisible(true, 1000);\n    const g2 = new GridRenderGovernor(10);\n    for (let i = 1; i <= 100; i++) g2.update(i, i * 5);\n    const pairs: [string, string][] = [\n      ['Paints while hidden', String(hiddenPaints)],\n      ['Revision shown after unhide', String(g.shownRevision)],\n      ['Burst: 100 updates in 500ms at 10Hz', 'paints ' + g2.paints],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Offscreen pause and render-rate cap\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F35',
  title: 'Offscreen pause and render-rate cap',
  description:
    'Hidden grids do not paint; visible bursts are capped to maxRenderHz.',
  expectedBehavior:
    'Zero paints while hidden, capped paints while visible, latest revision on return.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridRenderGovernor',
      description:
        'Pauses painting while hidden and caps paints to maxRenderHz; shows the latest revision when visible again.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const g = new GridRenderGovernor(10);
    g.setVisible(false, 0);
    for (let i = 1; i <= 40; i++) g.update(i, i * 5);
    const hiddenPaints = g.paints;
    g.setVisible(true, 1000);
    const g2 = new GridRenderGovernor(10);
    for (let i = 1; i <= 100; i++) g2.update(i, i * 5);
    const pairs: [string, string][] = [
      ['Paints while hidden', String(hiddenPaints)],
      ['Revision shown after unhide', String(g.shownRevision)],
      ['Burst: 100 updates in 500ms at 10Hz', 'paints ' + g2.paints],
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
      label: 'Offscreen pause and render-rate cap',
    });
    void demo;
  },
} satisfies Example;
