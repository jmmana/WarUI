import { mountGridDemo } from './_demo/index.js';
import { gridPanelCharts, GridChartsPanel } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridPanelCharts, GridChartsPanel } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst cfg = { position: 'right' as const, charts: [{ id: 'sales', type: 'bar', valueField: 'v', categoryField: 'region' }] };\nconst rows = [{ region: 'North', v: 1, y: 1 }, { region: 'South', v: 2, y: 2 }, { region: 'North', v: 3, y: 2 }];\nconst panel = new GridChartsPanel(cfg);\npanel.build(rows);\nconst first = panel.models[0];\npanel.refresh(rows, (r) => r.y === 2);\nconst restored = GridChartsPanel.restore(panel.saveState());\n    const pairs: [string, string][] = [\n      ['All rows', (first?.categories.join(', ') ?? '') + ' = ' + (first?.series[0]?.values.join(', ') ?? '')],\n      ['Filtered y=2', (panel.models[0]?.categories.join(', ') ?? '') + ' = ' + (panel.models[0]?.series[0]?.values.join(', ') ?? '')],\n      ['Builds / refreshes', String(panel.builds) + ' / ' + String(panel.refreshes)],\n      ['Restored config', JSON.stringify(restored.config.position)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Charts panel driven by grid data\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F32',
  title: 'Charts panel driven by grid data',
  description:
    'A charts panel builds charts from the filtered grid data, refreshes them on live updates and saves its configuration.',
  expectedBehavior:
    'Filtering to year 2 refreshes the values without rebuilding the chart.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridPanelCharts',
      description: 'Chart models from the current filtered and grouped rows.',
    },
    {
      kind: 'Function',
      name: 'GridChartsPanel',
      description:
        'Refresh updates values in place without rebuilding the chart instance.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const cfg = {
      position: 'right' as const,
      charts: [
        { id: 'sales', type: 'bar', valueField: 'v', categoryField: 'region' },
      ],
    };
    const rows = [
      { region: 'North', v: 1, y: 1 },
      { region: 'South', v: 2, y: 2 },
      { region: 'North', v: 3, y: 2 },
    ];
    const panel = new GridChartsPanel(cfg);
    panel.build(rows);
    const first = panel.models[0];
    panel.refresh(rows, (r) => r.y === 2);
    const restored = GridChartsPanel.restore(panel.saveState());
    const pairs: [string, string][] = [
      [
        'All rows',
        (first?.categories.join(', ') ?? '') +
          ' = ' +
          (first?.series[0]?.values.join(', ') ?? ''),
      ],
      [
        'Filtered y=2',
        (panel.models[0]?.categories.join(', ') ?? '') +
          ' = ' +
          (panel.models[0]?.series[0]?.values.join(', ') ?? ''),
      ],
      [
        'Builds / refreshes',
        String(panel.builds) + ' / ' + String(panel.refreshes),
      ],
      ['Restored config', JSON.stringify(restored.config.position)],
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
      label: 'Charts panel driven by grid data',
    });
    void demo;
  },
} satisfies Example;
