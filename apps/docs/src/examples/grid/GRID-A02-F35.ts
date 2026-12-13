import { mountGridDemo } from './_demo/index.js';
import { GridVue2Adapter } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridVue2Adapter } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const events: string[] = [];\n    const a = new GridVue2Adapter((e, p) => { events.push(e + ' ' + JSON.stringify(p)); });\n    a.setRows([{ id: 'a', n: 1 }, { id: 'b', n: 2 }]);\n    a.selected = new Set(['a', 'b']);\n    a.setRows([{ id: 'b', n: 2 }, { id: 'c', n: 3 }]);\n    a.commit('b', 20); a.commit('b', 20);\n    a.mounted(); a.beforeDestroy(); a.mounted();\n    const pairs: [string, string][] = [\n      ['Selected after replace', [...a.selected].join(', ')],\n      ['Editor row for c', String(a.scopedSlotProps('c').row?.id) + ' at index ' + a.scopedSlotProps('c').index],\n      ['Events', events.join(' | ')],\n      ['Listener sets', String(a.listeners)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Vue 2 legacy adapter\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F35',
  title: 'Vue 2 legacy adapter',
  description:
    'Scoped editors, selection retention and one-time commits on the Vue 2 lifecycle.',
  expectedBehavior:
    'Selected b survives a row swap; one commit event is emitted.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridVue2Adapter',
      description:
        'Vue 2 legacy adapter model: scoped editor receives the right row, selection survives row replacement.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const events: string[] = [];
    const a = new GridVue2Adapter((e, p) => {
      events.push(e + ' ' + JSON.stringify(p));
    });
    a.setRows([
      { id: 'a', n: 1 },
      { id: 'b', n: 2 },
    ]);
    a.selected = new Set(['a', 'b']);
    a.setRows([
      { id: 'b', n: 2 },
      { id: 'c', n: 3 },
    ]);
    a.commit('b', 20);
    a.commit('b', 20);
    a.mounted();
    a.beforeDestroy();
    a.mounted();
    const pairs: [string, string][] = [
      ['Selected after replace', [...a.selected].join(', ')],
      [
        'Editor row for c',
        String(a.scopedSlotProps('c').row?.id) +
          ' at index ' +
          a.scopedSlotProps('c').index,
      ],
      ['Events', events.join(' | ')],
      ['Listener sets', String(a.listeners)],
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
      label: 'Vue 2 legacy adapter',
    });
    void demo;
  },
} satisfies Example;
