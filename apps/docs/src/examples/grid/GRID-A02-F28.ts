import { mountGridDemo } from './_demo/index.js';
import {
  gridGetState,
  gridApplyState,
  gridSyncPanels,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridGetState, gridApplyState, gridSyncPanels } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst mk = (adapter: string, failed = false): GridShowcasePanel => ({ adapter, failed, state: { sort: [], filter: {}, page: 1 } });\nconst panels = [mk('react'), mk('vue'), mk('angular'), mk('blazor')];\nconst first = panels[0];\nif (first) first.state = { sort: [{ field: 'name', direction: 'asc' }], filter: { q: 'ana' }, page: 4 };\nconst ok = gridSyncPanels(panels, 0);\nconst withBroken = [mk('react'), mk('vue', true), mk('angular')];\nconst src = withBroken[0];\nif (src) src.state = { sort: [], filter: {}, page: 9 };\nconst partial = gridSyncPanels(withBroken, 0);\n    const pairs: [string, string][] = [\n      ['Synced state', JSON.stringify(panels[3]?.state)],\n      ['Divergence after sync', String(ok.diverged.length)],\n      ['With a failing panel', 'diverged: ' + partial.diverged.join(', ') + '; errors: ' + partial.errors.join(', ')],\n      ['Other panels still synced', 'angular page ' + String(withBroken[2]?.state.page)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Synchronized Multi-Adapter Live Showcase\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F28',
  title: 'Synchronized Multi-Adapter Live Showcase',
  description:
    'Grid state serializes to JSON and applies to every adapter; the diff indicator reports divergence and one failing panel does not break the rest.',
  expectedBehavior:
    'After syncing page 4 sorted by name, divergence is zero; a broken panel is isolated.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridGetState',
      description:
        'getState/applyState are plain JSON, so any adapters state applies to every other.',
    },
    {
      kind: 'Function',
      name: 'gridApplyState',
      description: 'gridApplyState',
    },
    {
      kind: 'Function',
      name: 'gridSyncPanels',
      description:
        'Syncs one action to every other panel; a failing panel does not break the others.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const mk = (adapter: string, failed = false): GridShowcasePanel => ({
      adapter,
      failed,
      state: { sort: [], filter: {}, page: 1 },
    });
    const panels = [mk('react'), mk('vue'), mk('angular'), mk('blazor')];
    const first = panels[0];
    if (first)
      first.state = {
        sort: [{ field: 'name', direction: 'asc' }],
        filter: { q: 'ana' },
        page: 4,
      };
    const ok = gridSyncPanels(panels, 0);
    const withBroken = [mk('react'), mk('vue', true), mk('angular')];
    const src = withBroken[0];
    if (src) src.state = { sort: [], filter: {}, page: 9 };
    const partial = gridSyncPanels(withBroken, 0);
    const pairs: [string, string][] = [
      ['Synced state', JSON.stringify(panels[3]?.state)],
      ['Divergence after sync', String(ok.diverged.length)],
      [
        'With a failing panel',
        'diverged: ' +
          partial.diverged.join(', ') +
          '; errors: ' +
          partial.errors.join(', '),
      ],
      [
        'Other panels still synced',
        'angular page ' + String(withBroken[2]?.state.page),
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
      label: 'Synchronized Multi-Adapter Live Showcase',
    });
    void demo;
  },
} satisfies Example;
