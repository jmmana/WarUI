import { mountGridDemo } from './_demo/index.js';
import { buildGridVisualManifest } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, buildGridVisualManifest } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const m = buildGridVisualManifest(['basic', 'pinned']);\n    const pairs: [string, string][] = [\n      ['Scenarios', m.scenarios.map((s) => `${s.id}/${s.theme}`).join(', ')],\n      ['0.05% diff passes', String(m.passes(0.0005))],\n      ['1% diff passes', String(m.passes(0.01))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Visual regression manifest\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F15',
  title: 'Visual regression manifest',
  description:
    'Scenarios expand across themes with animations disabled and a diff threshold.',
  expectedBehavior: 'Small diffs pass and large ones fail.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'buildGridVisualManifest',
      description:
        'Builds the visual regression manifest: scenarios x themes, with stabilisation CSS and diff threshold.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const m = buildGridVisualManifest(['basic', 'pinned']);
    const pairs: [string, string][] = [
      ['Scenarios', m.scenarios.map((s) => `${s.id}/${s.theme}`).join(', ')],
      ['0.05% diff passes', String(m.passes(0.0005))],
      ['1% diff passes', String(m.passes(0.01))],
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
      label: 'Visual regression manifest',
    });
    void demo;
  },
} satisfies Example;
