import { mountGridDemo } from './_demo/index.js';
import {
  gridRegisterChartType,
  gridRegisteredChartTypes,
  gridRenderChartType,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridRegisterChartType, gridRegisteredChartTypes, gridRenderChartType } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\ngridRegisterChartType('demoRadar', { requires: ['axes', 'values'], render: (d) => 'radar with ' + (d.axes?.length ?? 0) + ' axes' });\ngridRegisterChartType('demoFunnel', { requires: ['stages'], render: (d) => 'funnel with ' + (d.stages?.length ?? 0) + ' stages' });\n    const pairs: [string, string][] = [\n      ['Registered', gridRegisteredChartTypes().filter((t) => t.startsWith('demo')).join(', ')],\n      ['Radar, good shape', gridRenderChartType('demoRadar', { axes: [1, 2, 3], values: [4, 5, 6] }).output ?? ''],\n      ['Radar, wrong shape', gridRenderChartType('demoRadar', { values: [4] }).message ?? ''],\n      ['Unknown type', gridRenderChartType('demoSankey', {}).message ?? ''],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Extended chart type catalogue\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F40',
  title: 'Extended chart type catalogue',
  description:
    'Extra chart types register on demand, render from documented shapes and explain unsupported shapes instead of failing.',
  expectedBehavior:
    'A registered radar chart renders and a wrong shape produces a message.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridRegisterChartType',
      description:
        'Extra chart types register on demand so unused ones add nothing to the bundle.',
    },
    {
      kind: 'Function',
      name: 'gridRegisteredChartTypes',
      description: 'gridRegisteredChartTypes',
    },
    {
      kind: 'Function',
      name: 'gridRenderChartType',
      description:
        'Renders from the documented data shape; unsupported shapes return a message instead of throwing.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    gridRegisterChartType('demoRadar', {
      requires: ['axes', 'values'],
      render: (d) => 'radar with ' + (d.axes?.length ?? 0) + ' axes',
    });
    gridRegisterChartType('demoFunnel', {
      requires: ['stages'],
      render: (d) => 'funnel with ' + (d.stages?.length ?? 0) + ' stages',
    });
    const pairs: [string, string][] = [
      [
        'Registered',
        gridRegisteredChartTypes()
          .filter((t) => t.startsWith('demo'))
          .join(', '),
      ],
      [
        'Radar, good shape',
        gridRenderChartType('demoRadar', { axes: [1, 2, 3], values: [4, 5, 6] })
          .output ?? '',
      ],
      [
        'Radar, wrong shape',
        gridRenderChartType('demoRadar', { values: [4] }).message ?? '',
      ],
      ['Unknown type', gridRenderChartType('demoSankey', {}).message ?? ''],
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
      label: 'Extended chart type catalogue',
    });
    void demo;
  },
} satisfies Example;
