import { mountGridDemo } from './_demo/index.js';
import {
  gridTimePosition,
  gridTimeTicks,
  gridTimeTickLabel,
  gridTimeLayout,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridTimePosition, gridTimeTicks, gridTimeTickLabel, gridTimeLayout } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst d = (s: string) => Date.parse(s);\nconst points = [{ time: d('2024-01-01'), value: 1 }, { time: d('2024-01-02'), value: 3 }, { time: d('2024-01-11'), value: 2 }];\nconst layout = gridTimeLayout([points]);\nconst ticks = gridTimeTicks(d('2024-01-15'), d('2024-04-02'), 'month');\n    const pairs: [string, string][] = [\n      ['Point positions (0..1)', (layout.x[0] ?? []).map((n) => n.toFixed(2)).join(', ')],\n      ['Monthly ticks (en)', ticks.map((t) => gridTimeTickLabel(t, 'month', 'en-US')).join(', ')],\n      ['Monthly ticks (es)', ticks.map((t) => gridTimeTickLabel(t, 'month', 'es')).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Time-series axis for grid charts\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F29',
  title: 'Time-series axis for grid charts',
  description:
    'Points are positioned by time, ticks follow the chosen unit and labels follow the locale.',
  expectedBehavior:
    'The 10-day gap between points is shown proportionally and month labels differ per locale.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridTimePosition',
      description:
        'Position of a point along a time axis (0..1), positioned by time rather than index.',
    },
    {
      kind: 'Function',
      name: 'gridTimeTicks',
      description: 'gridTimeTicks',
    },
    {
      kind: 'Function',
      name: 'gridTimeTickLabel',
      description: 'Tick label formatted for the locale.',
    },
    {
      kind: 'Function',
      name: 'gridTimeLayout',
      description:
        'Layout of points for combination charts: every series shares one time scale.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const d = (s: string) => Date.parse(s);
    const points = [
      { time: d('2024-01-01'), value: 1 },
      { time: d('2024-01-02'), value: 3 },
      { time: d('2024-01-11'), value: 2 },
    ];
    const layout = gridTimeLayout([points]);
    const ticks = gridTimeTicks(d('2024-01-15'), d('2024-04-02'), 'month');
    const pairs: [string, string][] = [
      [
        'Point positions (0..1)',
        (layout.x[0] ?? []).map((n) => n.toFixed(2)).join(', '),
      ],
      [
        'Monthly ticks (en)',
        ticks.map((t) => gridTimeTickLabel(t, 'month', 'en-US')).join(', '),
      ],
      [
        'Monthly ticks (es)',
        ticks.map((t) => gridTimeTickLabel(t, 'month', 'es')).join(', '),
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
      label: 'Time-series axis for grid charts',
    });
    void demo;
  },
} satisfies Example;
