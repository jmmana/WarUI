import { mountGridDemo } from './_demo/index.js';
import {
  gridRegisterPivotAggFunc,
  gridPivotAggregate,
  gridPivotLeafRows,
  gridPivotCellValue,
  gridValidatePivotValues,
  gridPivotDisplay,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridRegisterPivotAggFunc, gridPivotAggregate, gridPivotLeafRows, gridPivotCellValue, gridValidatePivotValues, gridPivotDisplay } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = [\n  { region: 'North', q: 'Q1', sales: 10 }, { region: 'North', q: 'Q1', sales: 20 },\n  { region: 'North', q: 'Q2', sales: 60 }, { region: 'South', q: 'Q1', sales: 5 },\n];\nconst cfg = { rowFields: ['region'], colFields: ['q'] };\ngridRegisterPivotAggFunc('demoSpread', (vals) => Math.max(...vals) - Math.min(...vals));\nconst money = { field: 'sales', aggFunc: 'sum', label: 'Sales', valueFormatter: (n: number) => 'USD ' + n.toFixed(2) };\nconst raw = gridPivotCellValue(rows, cfg, money, ['North'], []);\n    const pairs: [string, string][] = [\n      ['North sum', String(raw)],\n      ['North average (leaf rows)', String(gridPivotCellValue(rows, cfg, { field: 'sales', aggFunc: 'avg' }, ['North'], []))],\n      ['North spread (custom)', String(gridPivotCellValue(rows, cfg, { field: 'sales', aggFunc: 'demoSpread' }, ['North'], []))],\n      ['Displayed vs raw', gridPivotDisplay(raw, money) + ' vs ' + String(raw)],\n      ['Duplicate unlabeled', gridValidatePivotValues([money, money]).join('; ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Value Zone and Aggregation Functions\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F04',
  title: 'Value Zone and Aggregation Functions',
  description:
    'Value fields aggregate leaf rows with built-in or registered functions; formatters change display only.',
  expectedBehavior:
    'Average equals the leaf-row average and the formatter leaves the raw value untouched.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridRegisterPivotAggFunc',
      description: 'gridRegisterPivotAggFunc',
    },
    {
      kind: 'Function',
      name: 'gridPivotAggregate',
      description:
        'Aggregates leaf values; custom functions receive the leaf values and the group context.',
    },
    {
      kind: 'Function',
      name: 'gridPivotLeafRows',
      description:
        'Leaf rows matching every row and column key of a cell (prefix paths).',
    },
    {
      kind: 'Function',
      name: 'gridPivotCellValue',
      description:
        'Cell raw value computed from the underlying leaf rows (average is never an average of averages).',
    },
    {
      kind: 'Function',
      name: 'gridValidatePivotValues',
      description:
        'Duplicate field+function pairs are allowed only with distinct labels.',
    },
    {
      kind: 'Function',
      name: 'gridPivotDisplay',
      description: 'valueFormatter changes display only.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { region: 'North', q: 'Q1', sales: 10 },
      { region: 'North', q: 'Q1', sales: 20 },
      { region: 'North', q: 'Q2', sales: 60 },
      { region: 'South', q: 'Q1', sales: 5 },
    ];
    const cfg = { rowFields: ['region'], colFields: ['q'] };
    gridRegisterPivotAggFunc(
      'demoSpread',
      (vals) => Math.max(...vals) - Math.min(...vals),
    );
    const money = {
      field: 'sales',
      aggFunc: 'sum',
      label: 'Sales',
      valueFormatter: (n: number) => 'USD ' + n.toFixed(2),
    };
    const raw = gridPivotCellValue(rows, cfg, money, ['North'], []);
    const pairs: [string, string][] = [
      ['North sum', String(raw)],
      [
        'North average (leaf rows)',
        String(
          gridPivotCellValue(
            rows,
            cfg,
            { field: 'sales', aggFunc: 'avg' },
            ['North'],
            [],
          ),
        ),
      ],
      [
        'North spread (custom)',
        String(
          gridPivotCellValue(
            rows,
            cfg,
            { field: 'sales', aggFunc: 'demoSpread' },
            ['North'],
            [],
          ),
        ),
      ],
      ['Displayed vs raw', gridPivotDisplay(raw, money) + ' vs ' + String(raw)],
      [
        'Duplicate unlabeled',
        gridValidatePivotValues([money, money]).join('; '),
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
      label: 'Value Zone and Aggregation Functions',
    });
    void demo;
  },
} satisfies Example;
