import { mountGridDemo } from './_demo/index.js';
import { createPluginContributions } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createPluginContributions } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst c = createPluginContributions({ coreEvents: ['sortChanged'] });\nc.contribute('p1', 'toolbar', { id: 'b', label: 'B', priority: 20 });\nc.contribute('p2', 'toolbar', { id: 'a', label: 'A', priority: 10 });\nconst dup = c.contribute('p2', 'toolbar', { id: 'a', label: 'dup' });\nconst before = c.render('toolbar').join(', ');\nc.dispose('p2');\nconst pairs: [string, string][] = [\n  ['Toolbar by priority', before],\n  ['Duplicate id', JSON.stringify(dup)],\n  ['After disposing p2', c.render('toolbar').join(', ')],\n  ['Event without namespace', JSON.stringify(c.emit('acme', 'done'))],\n  ['Core event name', JSON.stringify(c.emit('acme', 'sortChanged'))],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Plugin extension points\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A26-F16',
  title: 'Plugin extension points',
  description:
    'Plugins contribute toolbar, menu and status items by priority, with namespaced events.',
  expectedBehavior:
    'Items are ordered, duplicates refused, a throwing item is skipped and events need a namespace.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createPluginContributions',
      description: 'Creates the extension registry.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = createPluginContributions({ coreEvents: ['sortChanged'] });
    c.contribute('p1', 'toolbar', { id: 'b', label: 'B', priority: 20 });
    c.contribute('p2', 'toolbar', { id: 'a', label: 'A', priority: 10 });
    const dup = c.contribute('p2', 'toolbar', { id: 'a', label: 'dup' });
    const before = c.render('toolbar').join(', ');
    c.dispose('p2');
    const pairs: [string, string][] = [
      ['Toolbar by priority', before],
      ['Duplicate id', JSON.stringify(dup)],
      ['After disposing p2', c.render('toolbar').join(', ')],
      ['Event without namespace', JSON.stringify(c.emit('acme', 'done'))],
      ['Core event name', JSON.stringify(c.emit('acme', 'sortChanged'))],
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
      label: 'Plugin extension points',
    });
    void demo;
  },
} satisfies Example;
