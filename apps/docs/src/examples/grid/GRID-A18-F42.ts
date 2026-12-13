import { mountGridDemo } from './_demo/index.js';
import {
  gridEvalExpression,
  gridCalculatedValue,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridEvalExpression, gridCalculatedValue } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = [{ qty: 2, price: 10 }, { qty: 3, price: 20 }];\nlet rejected = '';\ntry { gridEvalExpression('alert(1)', {}); } catch (e) { rejected = (e as Error).message; }\n    const pairs: [string, string][] = [\n      ['Row mode qty*price', String(gridCalculatedValue({ name: 'revenue', expression: 'qty * price', mode: 'row' }, rows))],\n      ['Aggregate mode qty*price', String(gridCalculatedValue({ name: 'revenue', expression: 'qty * price', mode: 'aggregate' }, rows))],\n      ['Margin (sales-cost)/sales', String(gridEvalExpression('(sales - cost) / sales', { sales: 10, cost: 4 }))],\n      ['Code is rejected', rejected],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Pivot calculated fields\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F42',
  title: 'Pivot calculated fields',
  description:
    'Calculated fields use a safe expression parser, never eval, in row mode or aggregate mode.',
  expectedBehavior:
    'Row mode and aggregate mode give different documented results and code is rejected.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridEvalExpression',
      description: 'Safe recursive-descent expression parser; never uses eval.',
    },
    {
      kind: 'Function',
      name: 'gridCalculatedValue',
      description:
        'Row mode evaluates per leaf row then sums; aggregate mode evaluates over the groups aggregates.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { qty: 2, price: 10 },
      { qty: 3, price: 20 },
    ];
    let rejected = '';
    try {
      gridEvalExpression('alert(1)', {});
    } catch (e) {
      rejected = (e as Error).message;
    }
    const pairs: [string, string][] = [
      [
        'Row mode qty*price',
        String(
          gridCalculatedValue(
            { name: 'revenue', expression: 'qty * price', mode: 'row' },
            rows,
          ),
        ),
      ],
      [
        'Aggregate mode qty*price',
        String(
          gridCalculatedValue(
            { name: 'revenue', expression: 'qty * price', mode: 'aggregate' },
            rows,
          ),
        ),
      ],
      [
        'Margin (sales-cost)/sales',
        String(
          gridEvalExpression('(sales - cost) / sales', { sales: 10, cost: 4 }),
        ),
      ],
      ['Code is rejected', rejected],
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
      label: 'Pivot calculated fields',
    });
    void demo;
  },
} satisfies Example;
