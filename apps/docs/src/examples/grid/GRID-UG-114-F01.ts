import { mountGridDemo } from './_demo/index.js';
import { createGridRowHeaderColumns } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridRowHeaderColumns } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const r = createGridRowHeaderColumns([{ id: 'select', width: 40, order: 2, ariaLabel: 'Select row' }]);\n    r.addRowHeaderColumn({ id: 'number', width: 50, order: 1, ariaLabel: 'Row number', exportable: true });\n    const pairs: [string, string][] = [\n      ['Order', r.getRowHeaderColumns().map((c) => c.id).join(', ')],\n      ['Total width', `${r.totalWidth()} px`],\n      ['Exported', r.exportColumns().join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Custom row-header columns\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-UG-114-F01',
  title: 'Custom row-header columns',
  description:
    'Non-data columns such as row numbers and checkboxes sit before the data.',
  expectedBehavior: 'They order by priority and only export when opted in.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridRowHeaderColumns',
      description:
        'Manages non-data row header columns: ordered, pinned left, never exported unless opted in.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const r = createGridRowHeaderColumns([
      { id: 'select', width: 40, order: 2, ariaLabel: 'Select row' },
    ]);
    r.addRowHeaderColumn({
      id: 'number',
      width: 50,
      order: 1,
      ariaLabel: 'Row number',
      exportable: true,
    });
    const pairs: [string, string][] = [
      [
        'Order',
        r
          .getRowHeaderColumns()
          .map((c) => c.id)
          .join(', '),
      ],
      ['Total width', `${r.totalWidth()} px`],
      ['Exported', r.exportColumns().join(', ')],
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
      label: 'Custom row-header columns',
    });
    void demo;
  },
} satisfies Example;
