import { mountGridDemo } from './_demo/index.js';
import { createPluginManager } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createPluginManager } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst noop = () => undefined;\nconst ok = createPluginManager([\n  { id: 'c', requires: ['b'], init: noop, dispose: noop },\n  { id: 'b', requires: ['a'], init: noop, dispose: noop },\n  { id: 'a', init: noop, dispose: noop },\n]);\nconst loaded = ok.load();\nconst disposed = ok.dispose();\nconst cyc = createPluginManager([\n  { id: 'a', requires: ['b'], init: noop, dispose: noop },\n  { id: 'b', requires: ['a'], init: noop, dispose: noop },\n]).load();\nconst pairs: [string, string][] = [\n  ['Init order', loaded.ok ? loaded.order.join(' > ') : 'failed'],\n  ['Dispose order', disposed.join(' > ')],\n  ['Cycle', cyc.ok ? 'none' : cyc.errors.map((e) => JSON.stringify(e)).join('')],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Plugin dependencies and ordering\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A26-F15',
  title: 'Plugin dependencies and ordering',
  description:
    'Plugins declare requires, before and after; the manager initializes them in dependency order and disposes in reverse.',
  expectedBehavior:
    'Order respects declarations and a cycle is reported with the plugin ids.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createPluginManager',
      description: 'Creates the manager with load and dispose.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const noop = () => undefined;
    const ok = createPluginManager([
      { id: 'c', requires: ['b'], init: noop, dispose: noop },
      { id: 'b', requires: ['a'], init: noop, dispose: noop },
      { id: 'a', init: noop, dispose: noop },
    ]);
    const loaded = ok.load();
    const disposed = ok.dispose();
    const cyc = createPluginManager([
      { id: 'a', requires: ['b'], init: noop, dispose: noop },
      { id: 'b', requires: ['a'], init: noop, dispose: noop },
    ]).load();
    const pairs: [string, string][] = [
      ['Init order', loaded.ok ? loaded.order.join(' > ') : 'failed'],
      ['Dispose order', disposed.join(' > ')],
      [
        'Cycle',
        cyc.ok ? 'none' : cyc.errors.map((e) => JSON.stringify(e)).join(''),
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
      label: 'Plugin dependencies and ordering',
    });
    void demo;
  },
} satisfies Example;
