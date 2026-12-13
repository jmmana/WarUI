import { mountGridDemo } from './_demo/index.js';
import { resolveGridFilterUi } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, resolveGridFilterUi } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n\n    const pairs: [string, string][] = [\n      ['number', JSON.stringify(resolveGridFilterUi({ type: 'number' }))],\n      ['date', JSON.stringify(resolveGridFilterUi({ type: 'date' }))],\n      ['text in sidebar', JSON.stringify(resolveGridFilterUi({ filterPlacement: 'sidebar' }))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Per-column filter UI and placement\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F37',
  title: 'Per-column filter UI and placement',
  description:
    'The filter control and where it shows follow the column type unless overridden.',
  expectedBehavior:
    'Numbers get a range, dates a picker and explicit settings win.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'resolveGridFilterUi',
      description:
        'Picks the default filter UI for a column type and resolves whether the operator control shows.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pairs: [string, string][] = [
      ['number', JSON.stringify(resolveGridFilterUi({ type: 'number' }))],
      ['date', JSON.stringify(resolveGridFilterUi({ type: 'date' }))],
      [
        'text in sidebar',
        JSON.stringify(resolveGridFilterUi({ filterPlacement: 'sidebar' })),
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
      label: 'Per-column filter UI and placement',
    });
    void demo;
  },
} satisfies Example;
