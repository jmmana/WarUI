import { mountGridDemo } from './_demo/index.js';
import { GridAggregationController } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridAggregationController } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst make = (manual: boolean) => new GridAggregationController({ provider: (cols, q) => Promise.resolve({ a: q.filter === 'new' ? 200 : 100 }), local: () => 7, manualAggregation: manual });\nconst auto = make(false);\nconst manual = make(true);\nawait auto.refresh(['a', 'b'], { filter: 'old' });\nawait manual.refresh(['a', 'b'], { filter: 'old' });\n    const pairs: [string, string][] = [\n      ['Server a', String(auto.get('a'))],\n      ['Local fallback b', String(auto.get('b'))],\n      ['Manual mode b', String(manual.get('b'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Per-column server totals with local fallback\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A16-F52',
  title: 'Per-column server totals with local fallback',
  description:
    'A provider supplies server totals per column, local calculation fills the gaps and stale responses are ignored.',
  expectedBehavior:
    'Column a comes from the server, b falls back locally and manual mode leaves b empty.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridAggregationController',
      description:
        'Fetches server totals; stale responses (superseded by a newer filter) are ignored. Columns without a provider value fall back to local unless manual mode is on.',
    },
  ],
  sources: gridSources(snippet),
  async render(target) {
    const make = (manual: boolean) =>
      new GridAggregationController({
        provider: (cols, q) =>
          Promise.resolve({ a: q.filter === 'new' ? 200 : 100 }),
        local: () => 7,
        manualAggregation: manual,
      });
    const auto = make(false);
    const manual = make(true);
    await auto.refresh(['a', 'b'], { filter: 'old' });
    await manual.refresh(['a', 'b'], { filter: 'old' });
    const pairs: [string, string][] = [
      ['Server a', String(auto.get('a'))],
      ['Local fallback b', String(auto.get('b'))],
      ['Manual mode b', String(manual.get('b'))],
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
      label: 'Per-column server totals with local fallback',
    });
    void demo;
  },
} satisfies Example;
