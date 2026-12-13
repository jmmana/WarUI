import { mountGridDemo } from './_demo/index.js';
import { gridFooterLayout } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridFooterLayout } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst base = { containerHeight: 400, headerHeight: 40, footerHeight: 30 };\n    const pairs: [string, string][] = [\n      ['afterRows, 60px of rows', String(gridFooterLayout({ ...base, position: 'afterRows', rowsHeight: 60 }).footerTop)],\n      ['bottom, 60px of rows', String(gridFooterLayout({ ...base, position: 'bottom', rowsHeight: 60 }).footerTop)],\n      ['bottom, 5000px of rows', String(gridFooterLayout({ ...base, position: 'bottom', rowsHeight: 5000 }).footerTop)],\n      ['bottom + auto height', gridFooterLayout({ ...base, position: 'bottom', rowsHeight: 60, autoHeight: true }).warning ?? ''],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Footer docked to the container bottom\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F30',
  title: 'Footer docked to the container bottom',
  description:
    'The footer can follow the rows or be docked to the container bottom; auto-height grids ignore the option with a warning.',
  expectedBehavior:
    'Bottom mode keeps the footer at the same place for few and many rows.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridFooterLayout',
      description:
        'Footer top inside the container: docked to the bottom regardless of row count; auto-height ignores the option with a warning.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const base = { containerHeight: 400, headerHeight: 40, footerHeight: 30 };
    const pairs: [string, string][] = [
      [
        'afterRows, 60px of rows',
        String(
          gridFooterLayout({ ...base, position: 'afterRows', rowsHeight: 60 })
            .footerTop,
        ),
      ],
      [
        'bottom, 60px of rows',
        String(
          gridFooterLayout({ ...base, position: 'bottom', rowsHeight: 60 })
            .footerTop,
        ),
      ],
      [
        'bottom, 5000px of rows',
        String(
          gridFooterLayout({ ...base, position: 'bottom', rowsHeight: 5000 })
            .footerTop,
        ),
      ],
      [
        'bottom + auto height',
        gridFooterLayout({
          ...base,
          position: 'bottom',
          rowsHeight: 60,
          autoHeight: true,
        }).warning ?? '',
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
      label: 'Footer docked to the container bottom',
    });
    void demo;
  },
} satisfies Example;
