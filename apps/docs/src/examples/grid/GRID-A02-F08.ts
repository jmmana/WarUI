import { mountGridDemo } from './_demo/index.js';
import {
  gridTearFreeRead,
  GridConcurrentConfig,
  gridCellSuspense,
  gridP95,
  gridInputLatencyBudgetMs,
  gridWithinLatencyBudget,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridTearFreeRead, GridConcurrentConfig, gridCellSuspense, gridP95, gridInputLatencyBudgetMs, gridWithinLatencyBudget } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst cfg = new GridConcurrentConfig({ quickFilter: '' });\ncfg.render({ quickFilter: 'abc' });\ncfg.interrupt();\ncfg.commit();\nconst afterInterrupt = cfg.core.quickFilter;\ncfg.render({ quickFilter: 'abc' });\ncfg.commit();\nconst samples = Array.from({ length: 100 }, (_, i) => 5 + (i % 20));\n    const pairs: [string, string][] = [\n      ['Core after interrupted render', JSON.stringify(afterInterrupt)],\n      ['Core after committed render', JSON.stringify(cfg.core.quickFilter)],\n      ['Cells (one still loading)', gridCellSuspense([{ id: '1', ready: true, value: '42' }, { id: '2', ready: false, value: '7' }, { id: '3', ready: true, value: '9' }], 'Loading...').join(' | ')],\n      ['Input latency p95', String(gridP95(samples)) + ' ms (budget ' + gridInputLatencyBudgetMs + ' ms: ' + (gridWithinLatencyBudget(samples) ? 'ok' : 'over') + ')'],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"React Concurrent Rendering Safety\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F08',
  title: 'React Concurrent Rendering Safety',
  description:
    'Store reads are tear-free, interrupted renders never commit config to the core and async cells suspend individually.',
  expectedBehavior:
    'An interrupted render leaves the core config untouched and a slow cell shows only its own fallback.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridTearFreeRead',
      description:
        'Tear-free external store read: re-read until the version is stable during the render.',
    },
    {
      kind: 'Function',
      name: 'GridConcurrentConfig',
      description:
        'Interrupted renders never commit config to the core: only commit() writes.',
    },
    {
      kind: 'Function',
      name: 'gridCellSuspense',
      description:
        'Per-cell Suspense: a pending async cell shows its own fallback and does not block others.',
    },
    {
      kind: 'Function',
      name: 'gridP95',
      description: 'p95 input latency against the documented budget.',
    },
    {
      kind: 'Function',
      name: 'gridInputLatencyBudgetMs',
      description: 'gridInputLatencyBudgetMs',
    },
    {
      kind: 'Function',
      name: 'gridWithinLatencyBudget',
      description: 'gridWithinLatencyBudget',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const cfg = new GridConcurrentConfig({ quickFilter: '' });
    cfg.render({ quickFilter: 'abc' });
    cfg.interrupt();
    cfg.commit();
    const afterInterrupt = cfg.core.quickFilter;
    cfg.render({ quickFilter: 'abc' });
    cfg.commit();
    const samples = Array.from({ length: 100 }, (_, i) => 5 + (i % 20));
    const pairs: [string, string][] = [
      ['Core after interrupted render', JSON.stringify(afterInterrupt)],
      ['Core after committed render', JSON.stringify(cfg.core.quickFilter)],
      [
        'Cells (one still loading)',
        gridCellSuspense(
          [
            { id: '1', ready: true, value: '42' },
            { id: '2', ready: false, value: '7' },
            { id: '3', ready: true, value: '9' },
          ],
          'Loading...',
        ).join(' | '),
      ],
      [
        'Input latency p95',
        String(gridP95(samples)) +
          ' ms (budget ' +
          gridInputLatencyBudgetMs +
          ' ms: ' +
          (gridWithinLatencyBudget(samples) ? 'ok' : 'over') +
          ')',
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
      label: 'React Concurrent Rendering Safety',
    });
    void demo;
  },
} satisfies Example;
