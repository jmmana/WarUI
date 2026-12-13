import { mountGridDemo } from './_demo/index.js';
import { getGridIndicator } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, getGridIndicator } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const bands = [{ max: 50, status: 'good' as const, label: 'OK' }, { max: 90, status: 'warn' as const, label: 'Watch' }, { max: 100, status: 'bad' as const, label: 'Critical' }];\n    const pairs: [string, string][] = [\n      ['30', getGridIndicator(30, bands)?.text ?? ''],\n      ['70', getGridIndicator(70, bands)?.text ?? ''],\n      ['95', getGridIndicator(95, bands)?.status ?? ''],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Traffic-light indicators\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F58',
  title: 'Traffic-light indicators',
  description: 'Values map to good, warning or bad bands with text labels.',
  expectedBehavior: 'Each value picks the right band and carries a text label.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'getGridIndicator',
      description:
        'Traffic-light indicator from ascending threshold bands; the status is also returned as text for accessibility.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const bands = [
      { max: 50, status: 'good' as const, label: 'OK' },
      { max: 90, status: 'warn' as const, label: 'Watch' },
      { max: 100, status: 'bad' as const, label: 'Critical' },
    ];
    const pairs: [string, string][] = [
      ['30', getGridIndicator(30, bands)?.text ?? ''],
      ['70', getGridIndicator(70, bands)?.text ?? ''],
      ['95', getGridIndicator(95, bands)?.status ?? ''],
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
      label: 'Traffic-light indicators',
    });
    void demo;
  },
} satisfies Example;
