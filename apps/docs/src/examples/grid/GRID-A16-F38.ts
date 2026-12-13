import { mountGridDemo } from './_demo/index.js';
import { gridStatAggregate } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridStatAggregate } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst data = [2, 4, 4, 4, 5, 5, 7, 9, null];\n    const pairs: [string, string][] = (['median', 'q1', 'q3', 'stdev', 'stdevp', 'var', 'varp'] as const).map((f) => [f, String(gridStatAggregate(data, f))]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Median, quartile, standard deviation and variance aggregates\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A16-F38',
  title: 'Median, quartile, standard deviation and variance aggregates',
  description:
    'Statistical aggregate functions ignore nulls and use the documented inclusive quartile method.',
  expectedBehavior: 'Values match reference results for the classic data set.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridStatAggregate',
      description:
        'Statistical aggregates; nulls are ignored; quartiles use linear interpolation (inclusive method).',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const data = [2, 4, 4, 4, 5, 5, 7, 9, null];
    const pairs: [string, string][] = (
      ['median', 'q1', 'q3', 'stdev', 'stdevp', 'var', 'varp'] as const
    ).map((f) => [f, String(gridStatAggregate(data, f))]);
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
      label: 'Median, quartile, standard deviation and variance aggregates',
    });
    void demo;
  },
} satisfies Example;
