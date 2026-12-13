import { mountGridDemo } from './_demo/index.js';
import { createComputedColumnBuilder } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createComputedColumnBuilder } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = [\n      { revenue: 200, cost: 150 },\n      { revenue: 100, cost: 40 },\n    ];\n    const builder = createComputedColumnBuilder({ fields: ['revenue', 'cost'] });\n    const ok = builder.addComputedColumn({ name: 'margin', expression: '(revenue - cost) / revenue * 100' }, rows);\n    const bad = builder.preview('revenue +', rows);\n    const pairs: [string, string][] = [\n      ['margin preview', ok.values.join(', ')],\n      ['margin type', String(ok.type)],\n      ['revenue + (invalid)', bad.error ?? ''],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"End-user computed column builder\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A26-F26',
  title: 'End-user computed column builder',
  description:
    'Users write an expression, see a live preview with its inferred type, then add, edit or remove a computed column that is saved with the grid state.',
  expectedBehavior:
    'A valid expression previews the first rows, an invalid one shows an error and saved columns survive a reload.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createComputedColumnBuilder',
      description:
        'Creates a builder that validates with the safe expression parser and manages computed columns.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { revenue: 200, cost: 150 },
      { revenue: 100, cost: 40 },
    ];
    const builder = createComputedColumnBuilder({
      fields: ['revenue', 'cost'],
    });
    const ok = builder.addComputedColumn(
      { name: 'margin', expression: '(revenue - cost) / revenue * 100' },
      rows,
    );
    const bad = builder.preview('revenue +', rows);
    const pairs: [string, string][] = [
      ['margin preview', ok.values.join(', ')],
      ['margin type', String(ok.type)],
      ['revenue + (invalid)', bad.error ?? ''],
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
      label: 'End-user computed column builder',
    });
    void demo;
  },
} satisfies Example;
