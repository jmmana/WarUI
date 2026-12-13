import { mountGridDemo } from './_demo/index.js';
import {
  gridVueModels,
  gridVueEmits,
  GridVueBinding,
  gridVueListeners,
  gridVueSlotNames,
  gridVueSupport,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridVueModels, gridVueEmits, GridVueBinding, gridVueListeners, gridVueSlotNames, gridVueSupport } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst b = new GridVueBinding();\nconst sel = ['r1', 'r2'];\nb.coreChanged('selection', sel);\nb.coreChanged('selection', sel);\nb.coreChanged('sort-model', [{ field: 'name', dir: 'asc' }]);\nb.coreChanged('page', 3);\n    const pairs: [string, string][] = [\n      ['Declared emits', gridVueEmits().join(', ')],\n      ['Emitted', b.emitted.map((e) => e.name).join(', ')],\n      ['Listeners (attrs fallthrough)', gridVueListeners(['row-click'], ['row-click', 'cell-edit']).join(', ')],\n      ['Slots for price', gridVueSlotNames('price').join(', ')],\n      ['Support', JSON.stringify(gridVueSupport)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Vue 3 Adapter\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F19',
  title: 'Vue 3 Adapter',
  description:
    'The Vue adapter supports v-model on selection, filter, sort and page, typed emits and per-field slots without duplicate listeners.',
  expectedBehavior:
    'Grid changes emit one update event each and slots are named per field.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridVueModels',
      description: 'gridVueModels',
    },
    {
      kind: 'Function',
      name: 'gridVueEmits',
      description:
        'v-model on selection, filter model, sort model and page: update: events for each.',
    },
    {
      kind: 'Function',
      name: 'GridVueBinding',
      description:
        'Binds v-model props to the core; changes flow out through update: exactly once.',
    },
    {
      kind: 'Function',
      name: 'gridVueListeners',
      description:
        'Attribute fallthrough must not register a declared event twice.',
    },
    {
      kind: 'Function',
      name: 'gridVueSlotNames',
      description: 'gridVueSlotNames',
    },
    {
      kind: 'Function',
      name: 'gridVueSupport',
      description: 'gridVueSupport',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const b = new GridVueBinding();
    const sel = ['r1', 'r2'];
    b.coreChanged('selection', sel);
    b.coreChanged('selection', sel);
    b.coreChanged('sort-model', [{ field: 'name', dir: 'asc' }]);
    b.coreChanged('page', 3);
    const pairs: [string, string][] = [
      ['Declared emits', gridVueEmits().join(', ')],
      ['Emitted', b.emitted.map((e) => e.name).join(', ')],
      [
        'Listeners (attrs fallthrough)',
        gridVueListeners(['row-click'], ['row-click', 'cell-edit']).join(', '),
      ],
      ['Slots for price', gridVueSlotNames('price').join(', ')],
      ['Support', JSON.stringify(gridVueSupport)],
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
      label: 'Vue 3 Adapter',
    });
    void demo;
  },
} satisfies Example;
