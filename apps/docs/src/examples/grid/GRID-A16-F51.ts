import { mountGridDemo } from './_demo/index.js';
import {
  gridAutoAggregationMap,
  gridResolveAutoAggregation,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridAutoAggregationMap, gridResolveAutoAggregation } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n\n    const pairs: [string, string][] = [\n      ['number', gridResolveAutoAggregation('number')],\n      ['percent', gridResolveAutoAggregation('percent')],\n      ['date', gridResolveAutoAggregation('date')],\n      ['boolean', gridResolveAutoAggregation('boolean')],\n      ['number (override avg)', gridResolveAutoAggregation('number', { number: 'avg' })],\n      ['geometry (unknown)', gridResolveAutoAggregation('geometry')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Type-inferred default aggregation\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A16-F51',
  title: 'Type-inferred default aggregation',
  description:
    'aggFunc auto picks an aggregate from the column type with overrides and a count fallback.',
  expectedBehavior:
    'Each type shows its default, an override and the unknown-type fallback.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridAutoAggregationMap',
      description: 'gridAutoAggregationMap',
    },
    {
      kind: 'Function',
      name: 'gridResolveAutoAggregation',
      description:
        'Resolves aggFunc auto from the column type; overrides win and unknown types use count.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pairs: [string, string][] = [
      ['number', gridResolveAutoAggregation('number')],
      ['percent', gridResolveAutoAggregation('percent')],
      ['date', gridResolveAutoAggregation('date')],
      ['boolean', gridResolveAutoAggregation('boolean')],
      [
        'number (override avg)',
        gridResolveAutoAggregation('number', { number: 'avg' }),
      ],
      ['geometry (unknown)', gridResolveAutoAggregation('geometry')],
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
      label: 'Type-inferred default aggregation',
    });
    void demo;
  },
} satisfies Example;
