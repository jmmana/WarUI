import { mountGridDemo } from './_demo/index.js';
import {
  gridPivotSummaryMessages,
  gridPivotSummaryText,
  gridVizTextAlternatives,
  gridMissingTextAlternatives,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridPivotSummaryMessages, gridPivotSummaryText, gridVizTextAlternatives, gridMissingTextAlternatives } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst input = { rowCount: 3, columnCount: 4, rowFields: ['region'], valueLabel: 'Sales', grandTotal: 120, top: { label: 'North', value: 70 } };\nconst series = [{ name: 'Sales', values: [70, 30, 20] }];\n    const pairs: [string, string][] = [\n      ['Summary (en)', gridPivotSummaryText(input)],\n      ['Summary (es)', gridPivotSummaryText(input, { summary: 'Tabla dinamica con {rows} filas por {fields} y {columns} columnas. {value}: {total}.' })],\n      ['Shortcut', gridPivotSummaryMessages.shortcut ?? ''],\n      ['Bar alternative', gridVizTextAlternatives.bar?.(series) ?? ''],\n      ['Types without alternative', gridMissingTextAlternatives(['bar', 'line', 'pie', 'radar']).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Accessible Pivot and Visualization Summary Mode\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F24',
  title: 'Accessible Pivot and Visualization Summary Mode',
  description:
    'A localizable summary describes the pivot in words and every visualization type has a text alternative.',
  expectedBehavior:
    'The summary names rows, columns and totals and the chart text alternative lists the values.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridPivotSummaryMessages',
      description: 'gridPivotSummaryMessages',
    },
    {
      kind: 'Function',
      name: 'gridPivotSummaryText',
      description: 'Localizable summary text from a template.',
    },
    {
      kind: 'Function',
      name: 'gridVizTextAlternatives',
      description: 'Text alternatives exist for every visualization type.',
    },
    {
      kind: 'Function',
      name: 'gridMissingTextAlternatives',
      description: 'gridMissingTextAlternatives',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const input = {
      rowCount: 3,
      columnCount: 4,
      rowFields: ['region'],
      valueLabel: 'Sales',
      grandTotal: 120,
      top: { label: 'North', value: 70 },
    };
    const series = [{ name: 'Sales', values: [70, 30, 20] }];
    const pairs: [string, string][] = [
      ['Summary (en)', gridPivotSummaryText(input)],
      [
        'Summary (es)',
        gridPivotSummaryText(input, {
          summary:
            'Tabla dinamica con {rows} filas por {fields} y {columns} columnas. {value}: {total}.',
        }),
      ],
      ['Shortcut', gridPivotSummaryMessages.shortcut ?? ''],
      ['Bar alternative', gridVizTextAlternatives.bar?.(series) ?? ''],
      [
        'Types without alternative',
        gridMissingTextAlternatives(['bar', 'line', 'pie', 'radar']).join(', '),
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
      label: 'Accessible Pivot and Visualization Summary Mode',
    });
    void demo;
  },
} satisfies Example;
