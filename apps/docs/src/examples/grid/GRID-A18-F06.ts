import { mountGridDemo } from './_demo/index.js';
import {
  gridChooserFieldList,
  GridFieldChooser,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridChooserFieldList, GridFieldChooser } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst fields = [{ name: 'region' }, { name: 'sales', allowedZones: ['values' as const] }, { name: 'year' }];\nconst start = { zones: { rows: [] as string[], columns: [] as string[], values: [] as string[], available: ['region', 'sales', 'year'] } };\nconst chooser = new GridFieldChooser(fields, start, { deferUpdates: true });\nconst forbidden = chooser.drop('sales', 'rows');\nchooser.drop('region', 'rows');\nchooser.drop('sales', 'values');\nconst pendingRecomputes = chooser.recomputes;\nchooser.cancel();\nconst afterCancel = JSON.stringify(chooser.pendingState.zones.rows);\nchooser.drop('region', 'rows');\nchooser.apply();\n    const pairs: [string, string][] = [\n      ['Field list', gridChooserFieldList(fields).join(', ')],\n      ['Drop sales into rows', forbidden ? 'accepted' : 'rejected'],\n      ['Recomputes before Apply', String(pendingRecomputes)],\n      ['Rows after Cancel', afterCancel],\n      ['Rows after Apply', JSON.stringify(chooser.state.zones.rows) + ', recomputes ' + chooser.recomputes],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Field Chooser Panel\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F06',
  title: 'Field Chooser Panel',
  description:
    'Fields are dragged into zones; forbidden drops are rejected and deferred updates recompute only on Apply.',
  expectedBehavior: 'Cancel reverts pending changes and Apply recomputes once.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridChooserFieldList',
      description: 'Field list: every eligible field exactly once.',
    },
    {
      kind: 'Function',
      name: 'GridFieldChooser',
      description:
        'Controller with deferred apply, cancel and a mirror of the programmatic config.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const fields = [
      { name: 'region' },
      { name: 'sales', allowedZones: ['values' as const] },
      { name: 'year' },
    ];
    const start = {
      zones: {
        rows: [] as string[],
        columns: [] as string[],
        values: [] as string[],
        available: ['region', 'sales', 'year'],
      },
    };
    const chooser = new GridFieldChooser(fields, start, { deferUpdates: true });
    const forbidden = chooser.drop('sales', 'rows');
    chooser.drop('region', 'rows');
    chooser.drop('sales', 'values');
    const pendingRecomputes = chooser.recomputes;
    chooser.cancel();
    const afterCancel = JSON.stringify(chooser.pendingState.zones.rows);
    chooser.drop('region', 'rows');
    chooser.apply();
    const pairs: [string, string][] = [
      ['Field list', gridChooserFieldList(fields).join(', ')],
      ['Drop sales into rows', forbidden ? 'accepted' : 'rejected'],
      ['Recomputes before Apply', String(pendingRecomputes)],
      ['Rows after Cancel', afterCancel],
      [
        'Rows after Apply',
        JSON.stringify(chooser.state.zones.rows) +
          ', recomputes ' +
          chooser.recomputes,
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
      label: 'Field Chooser Panel',
    });
    void demo;
  },
} satisfies Example;
