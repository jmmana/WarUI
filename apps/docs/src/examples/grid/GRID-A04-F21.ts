import { mountGridDemo } from './_demo/index.js';
import { createRowSelectionSet } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [];

const snippet =
  "import { defineWarGrid, createRowSelectionSet } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { all: true };\nconst inputs: string[] = [];\nconst pairs = (): [string, string][] => (() => {const sel = createRowSelectionSet();\n      if (s.all) sel.selectAll();\n      for (const id of ['row-17', 'row-503']) sel.toggle(id);\n      const total = 1_000_000;\n      return [['Mode', sel.mode], ['Selected rows of ' + total.toLocaleString(), sel.count(total).toLocaleString()], ['Is row-999999 (never loaded) selected', String(sel.isSelected('row-999999'))], ['Payload for the server', JSON.stringify(sel.toJSON())]];})();\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Selection across unloaded rows\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Measure\", width: 260 },\n  { id: 'result', field: 'result', header: \"Value\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A04-F21',
  title: 'Selection across unloaded rows',
  description:
    'Select all works for a million rows without loading them, by remembering the rows left out instead of the rows picked.',
  expectedBehavior:
    'After Select all the count equals the total; each deselected row is listed as an exclusion.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createRowSelectionSet',
      description: 'Id based selection with include and exclude modes.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { all: true };
    const pairs = (): [string, string][] =>
      (() => {
        const sel = createRowSelectionSet();
        if (s.all) sel.selectAll();
        for (const id of ['row-17', 'row-503']) sel.toggle(id);
        const total = 1_000_000;
        return [
          ['Mode', sel.mode],
          [
            'Selected rows of ' + total.toLocaleString(),
            sel.count(total).toLocaleString(),
          ],
          [
            'Is row-999999 (never loaded) selected',
            String(sel.isSelected('row-999999')),
          ],
          ['Payload for the server', JSON.stringify(sel.toJSON())],
        ];
      })();
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        { id: 'input', field: 'input', header: 'Measure', width: 260 },
        { id: 'result', field: 'result', header: 'Value', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Selection across unloaded rows',
    });
    const update = () => demo.grid.setRows(rows());
    demo.toggle('Select all first', true, (checked) => {
      s.all = checked;
      update();
    });
  },
} satisfies Example;
