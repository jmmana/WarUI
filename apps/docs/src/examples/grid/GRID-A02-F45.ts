import { mountGridDemo } from './_demo/index.js';
import { createGridSliceStore, gridSubscribe } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridSliceStore, gridSubscribe } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const store = createGridSliceStore({ order: ['b', 'a'], filter: '' });\n    let shown = '';\n    const sub = gridSubscribe(store, (s) => s.order, (v) => { shown = v.join(', '); });\n    store.setState({ filter: 'x' });\n    store.setState({ filter: 'xy' });\n    store.setState({ order: ['a', 'b'] });\n    const before = sub.renders();\n    sub.unsubscribe();\n    store.setState({ order: ['z'] });\n    const pairs: [string, string][] = [\n      ['Displayed order', shown],\n      ['Renders (initial + sort)', String(before)],\n      ['After unsubscribe', 'renders ' + sub.renders() + ', listeners ' + store.listenerCount],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"React Compiler-aware subscriptions\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F45',
  title: 'React Compiler-aware subscriptions',
  description: 'A selector subscription re-renders only for its slice.',
  expectedBehavior: 'Sorting renders once more; unrelated updates do not.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridSliceStore',
      description:
        'External store with selector subscriptions: re-renders only when the selected slice changes (compiler-safe, no mutation).',
    },
    {
      kind: 'Function',
      name: 'gridSubscribe',
      description:
        'GridSubscribe: calls `render` only when the selector output changes (shallow identity).',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const store = createGridSliceStore({ order: ['b', 'a'], filter: '' });
    let shown = '';
    const sub = gridSubscribe(
      store,
      (s) => s.order,
      (v) => {
        shown = v.join(', ');
      },
    );
    store.setState({ filter: 'x' });
    store.setState({ filter: 'xy' });
    store.setState({ order: ['a', 'b'] });
    const before = sub.renders();
    sub.unsubscribe();
    store.setState({ order: ['z'] });
    const pairs: [string, string][] = [
      ['Displayed order', shown],
      ['Renders (initial + sort)', String(before)],
      [
        'After unsubscribe',
        'renders ' + sub.renders() + ', listeners ' + store.listenerCount,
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
      label: 'React Compiler-aware subscriptions',
    });
    void demo;
  },
} satisfies Example;
