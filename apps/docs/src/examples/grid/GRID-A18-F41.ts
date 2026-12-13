import { mountGridDemo } from './_demo/index.js';
import {
  gridSerializeAnnotated,
  gridRestoreAnnotated,
  gridCrosshair,
  gridNavigatorZoom,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridSerializeAnnotated, gridRestoreAnnotated, gridCrosshair, gridNavigatorZoom } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst model = { version: 1 as const, type: 'line', categories: ['Jan', 'Feb', 'Mar', 'Apr'], series: [{ name: 'Sales', values: [1, 2, 3, 4] }], axisTitles: {} };\nconst saved = gridSerializeAnnotated({ model, annotations: [{ id: 'a1', index: 2, text: 'Campaign launch' }] });\nconst restored = gridRestoreAnnotated(saved);\nconst cross = gridCrosshair(model, 0.7);\nconst zoomed = gridNavigatorZoom(model, { from: 1, to: 2 });\n    const pairs: [string, string][] = [\n      ['Restored annotations', restored.annotations.map((a) => a.text + ' @' + model.categories[a.index]).join(', ')],\n      ['Crosshair at 70%', cross.category + ' = ' + JSON.stringify(cross.values)],\n      ['Navigator zoom', zoomed.categories.join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Chart analysis tools\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F41',
  title: 'Chart analysis tools',
  description:
    'Annotations persist inside the chart model, the crosshair reports the nearest point and the navigator zooms the main chart.',
  expectedBehavior:
    'The crosshair shows exact values and the navigator narrows the range.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridSerializeAnnotated',
      description:
        'Annotations are stored in the chart model JSON and restored with it.',
    },
    {
      kind: 'Function',
      name: 'gridRestoreAnnotated',
      description: 'gridRestoreAnnotated',
    },
    {
      kind: 'Function',
      name: 'gridCrosshair',
      description:
        'Crosshair: exact values of the nearest point to a normalized x position.',
    },
    {
      kind: 'Function',
      name: 'gridNavigatorZoom',
      description:
        'Navigator selection zooms the main chart (and back with null).',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const model = {
      version: 1 as const,
      type: 'line',
      categories: ['Jan', 'Feb', 'Mar', 'Apr'],
      series: [{ name: 'Sales', values: [1, 2, 3, 4] }],
      axisTitles: {},
    };
    const saved = gridSerializeAnnotated({
      model,
      annotations: [{ id: 'a1', index: 2, text: 'Campaign launch' }],
    });
    const restored = gridRestoreAnnotated(saved);
    const cross = gridCrosshair(model, 0.7);
    const zoomed = gridNavigatorZoom(model, { from: 1, to: 2 });
    const pairs: [string, string][] = [
      [
        'Restored annotations',
        restored.annotations
          .map((a) => a.text + ' @' + model.categories[a.index])
          .join(', '),
      ],
      [
        'Crosshair at 70%',
        cross.category + ' = ' + JSON.stringify(cross.values),
      ],
      ['Navigator zoom', zoomed.categories.join(', ')],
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
      label: 'Chart analysis tools',
    });
    void demo;
  },
} satisfies Example;
