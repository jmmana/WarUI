import { mountGridDemo } from './_demo/index.js';
import {
  gridPivotRequestVersion,
  gridBuildPivotRequest,
  gridRefreshPivotServer,
  gridServerDrillDown,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridPivotRequestVersion, gridBuildPivotRequest, gridRefreshPivotServer, gridServerDrillDown } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst calls: string[] = [];\nconst ds = {\n  getPivotRows: () => { calls.push('getPivotRows'); return Promise.resolve({ rows: [{ region: 'North', total: 30 }], resultColumns: ['2024', '2025'], totals: { all: 99 } }); },\n  getPivotSourceRows: () => { calls.push('getPivotSourceRows'); return Promise.resolve([{ id: 1, region: 'North' }]); },\n};\nconst req = gridBuildPivotRequest({ rowGroupCols: ['region'], pivotCols: ['year'], valueCols: [{ field: 'sales', aggFunc: 'sum' }] }, [['North']]);\nconst res = await gridRefreshPivotServer(ds, req);\nconst source = await gridServerDrillDown(ds, ['North'], ['2024']);\n    const pairs: [string, string][] = [\n      ['Request', JSON.stringify({ version: req.version, groupKeys: req.groupKeys })],\n      ['Result columns', res.columns.join(', ')],\n      ['Server totals', JSON.stringify(res.totals)],\n      ['Drill-down rows', JSON.stringify(source)],\n      ['Calls', calls.join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Server-Side Pivot Delegation\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F23',
  title: 'Server-Side Pivot Delegation',
  description:
    'The server computes pivot rows, result columns and totals; only expanded paths are requested and drill-down uses a separate call.',
  expectedBehavior:
    'The request carries a version and group keys, totals come straight from the response.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridPivotRequestVersion',
      description: 'gridPivotRequestVersion',
    },
    {
      kind: 'Function',
      name: 'gridBuildPivotRequest',
      description: 'Only the visible or expanded group paths are requested.',
    },
    {
      kind: 'Function',
      name: 'gridRefreshPivotServer',
      description:
        'Server mode: totals come from the response and are never recomputed by the client.',
    },
    {
      kind: 'Function',
      name: 'gridServerDrillDown',
      description: 'Drill-down in server mode uses a separate request.',
    },
  ],
  sources: gridSources(snippet),
  async render(target) {
    const calls: string[] = [];
    const ds = {
      getPivotRows: () => {
        calls.push('getPivotRows');
        return Promise.resolve({
          rows: [{ region: 'North', total: 30 }],
          resultColumns: ['2024', '2025'],
          totals: { all: 99 },
        });
      },
      getPivotSourceRows: () => {
        calls.push('getPivotSourceRows');
        return Promise.resolve([{ id: 1, region: 'North' }]);
      },
    };
    const req = gridBuildPivotRequest(
      {
        rowGroupCols: ['region'],
        pivotCols: ['year'],
        valueCols: [{ field: 'sales', aggFunc: 'sum' }],
      },
      [['North']],
    );
    const res = await gridRefreshPivotServer(ds, req);
    const source = await gridServerDrillDown(ds, ['North'], ['2024']);
    const pairs: [string, string][] = [
      [
        'Request',
        JSON.stringify({ version: req.version, groupKeys: req.groupKeys }),
      ],
      ['Result columns', res.columns.join(', ')],
      ['Server totals', JSON.stringify(res.totals)],
      ['Drill-down rows', JSON.stringify(source)],
      ['Calls', calls.join(', ')],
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
      label: 'Server-Side Pivot Delegation',
    });
    void demo;
  },
} satisfies Example;
