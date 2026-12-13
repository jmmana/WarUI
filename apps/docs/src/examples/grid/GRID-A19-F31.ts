import { mountGridDemo } from './_demo/index.js';
import { createRowHiding } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createRowHiding } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id }));\nconst hiding = createRowHiding({ beforeRowHide: (ids) => !ids.includes('a') });\nconst blocked = hiding.hideRows(['a']);\nhiding.hideRows(['b', 'c', 'e']);\nconst ids = (list: { id: string }[]) => list.map((r) => r.id).join(', ');\nconst pairs: [string, string][] = [\n  ['Hide a (cancelled by beforeRowHide)', String(blocked.length) + ' hidden'],\n  ['Displayed', ids(hiding.display(rows))],\n  ['In aggregates', ids(hiding.forAggregates(rows))],\n  ['Copied', ids(hiding.forCopy(rows))],\n  ['Markers', hiding.indicators(rows).map((m) => m.ids.join('+') + ' after row ' + m.afterIndex).join('; ')],\n  ['Saved state', hiding.save().join(', ')],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Hide and unhide individual rows\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A19-F31',
  title: 'Hide and unhide individual rows',
  description:
    'Rows are hidden without filtering or deleting them, with cancellable events, a marker where rows are hidden, and copy and export that skip them.',
  expectedBehavior:
    'Hidden rows leave the display but stay in data and aggregates, copy skips them unless configured, and the state is saved.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createRowHiding',
      description:
        'Creates hideRows, showRows, isRowHidden and the display helpers.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id }));
    const hiding = createRowHiding({
      beforeRowHide: (ids) => !ids.includes('a'),
    });
    const blocked = hiding.hideRows(['a']);
    hiding.hideRows(['b', 'c', 'e']);
    const ids = (list: { id: string }[]) => list.map((r) => r.id).join(', ');
    const pairs: [string, string][] = [
      [
        'Hide a (cancelled by beforeRowHide)',
        String(blocked.length) + ' hidden',
      ],
      ['Displayed', ids(hiding.display(rows))],
      ['In aggregates', ids(hiding.forAggregates(rows))],
      ['Copied', ids(hiding.forCopy(rows))],
      [
        'Markers',
        hiding
          .indicators(rows)
          .map((m) => m.ids.join('+') + ' after row ' + m.afterIndex)
          .join('; '),
      ],
      ['Saved state', hiding.save().join(', ')],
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
      label: 'Hide and unhide individual rows',
    });
    void demo;
  },
} satisfies Example;
