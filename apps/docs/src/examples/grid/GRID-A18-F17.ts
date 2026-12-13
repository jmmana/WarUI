import { mountGridDemo } from './_demo/index.js';
import {
  gridChartModelVersion,
  gridRegisterChartAdapter,
  GridChartHost,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridChartModelVersion, gridRegisterChartAdapter, GridChartHost } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst log: string[] = [];\ngridRegisterChartAdapter('demo', { supportedTypes: ['bar'], create: () => log.push('create'), update: () => log.push('update'), destroy: () => log.push('destroy') });\ngridRegisterChartAdapter('broken', { supportedTypes: ['bar'], create: () => { throw new Error('renderer crashed'); }, update: () => undefined, destroy: () => undefined });\nconst model = { version: gridChartModelVersion, type: 'bar', categories: ['Q1', 'Q2'], series: [{ name: 'Sales', values: [3, 5] }], axisTitles: { y: 'USD' } };\nconst host = new GridChartHost();\nhost.open('demo', 'panel', model);\nhost.update(model);\nhost.close();\nconst errors: string[] = [];\nnew GridChartHost((m) => errors.push(m)).open('broken', 'panel', model);\n    const pairs: [string, string][] = [\n      ['Model version', String(model.version)],\n      ['Lifecycle', log.join(' > ')],\n      ['onChartError', errors.join('; ')],\n      ['Model JSON', JSON.stringify(model)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Chart Adapter Interface\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F17',
  title: 'Chart Adapter Interface',
  description:
    'Charts render through a registered adapter with a versioned JSON model; errors are caught and destroy runs on close.',
  expectedBehavior:
    'The lifecycle log shows create, update and destroy and a failing adapter is reported without throwing.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridChartModelVersion',
      description: 'gridChartModelVersion',
    },
    {
      kind: 'Function',
      name: 'gridRegisterChartAdapter',
      description: 'gridRegisterChartAdapter',
    },
    {
      kind: 'Function',
      name: 'GridChartHost',
      description:
        'Hosts a chart: adapter errors are caught and reported via onChartError; destroy is called on close.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const log: string[] = [];
    gridRegisterChartAdapter('demo', {
      supportedTypes: ['bar'],
      create: () => log.push('create'),
      update: () => log.push('update'),
      destroy: () => log.push('destroy'),
    });
    gridRegisterChartAdapter('broken', {
      supportedTypes: ['bar'],
      create: () => {
        throw new Error('renderer crashed');
      },
      update: () => undefined,
      destroy: () => undefined,
    });
    const model = {
      version: gridChartModelVersion,
      type: 'bar',
      categories: ['Q1', 'Q2'],
      series: [{ name: 'Sales', values: [3, 5] }],
      axisTitles: { y: 'USD' },
    };
    const host = new GridChartHost();
    host.open('demo', 'panel', model);
    host.update(model);
    host.close();
    const errors: string[] = [];
    new GridChartHost((m) => errors.push(m)).open('broken', 'panel', model);
    const pairs: [string, string][] = [
      ['Model version', String(model.version)],
      ['Lifecycle', log.join(' > ')],
      ['onChartError', errors.join('; ')],
      ['Model JSON', JSON.stringify(model)],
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
      label: 'Chart Adapter Interface',
    });
    void demo;
  },
} satisfies Example;
