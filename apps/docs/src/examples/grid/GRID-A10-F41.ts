import { mountGridDemo } from './_demo/index.js';
import { createGridValueMenu } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridValueMenu } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const m = createGridValueMenu(['Apple', 'Apricot', 'Banana']);\n    m.clearAll('ap');\n    m.toggle('Apple');\n    const pairs: [string, string][] = [\n      ['Selected', m.selected.join(', ')],\n      ['Listed for \"ap\"', m.list('ap').map((x) => `${x.value}${x.checked ? ' (on)' : ''}`).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Spreadsheet-style filter menu\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F41',
  title: 'Spreadsheet-style filter menu',
  description:
    'A value menu searches, selects all and toggles individual values.',
  expectedBehavior: 'Clear all within a search only affects the shown values.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridValueMenu',
      description:
        'Spreadsheet-style value menu: search, select all, per-value toggles and a scope for which values are listed.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const m = createGridValueMenu(['Apple', 'Apricot', 'Banana']);
    m.clearAll('ap');
    m.toggle('Apple');
    const pairs: [string, string][] = [
      ['Selected', m.selected.join(', ')],
      [
        'Listed for "ap"',
        m
          .list('ap')
          .map((x) => `${x.value}${x.checked ? ' (on)' : ''}`)
          .join(', '),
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
      label: 'Spreadsheet-style filter menu',
    });
    void demo;
  },
} satisfies Example;
