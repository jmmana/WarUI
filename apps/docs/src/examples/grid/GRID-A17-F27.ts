import { mountGridDemo } from './_demo/index.js';
import { createTreeReveal } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createTreeReveal } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst log: string[] = [];\nconst reveal = createTreeReveal({\n  nodes: () => [\n    { id: 'a', parentId: null },\n    { id: 'b', parentId: 'a', lazy: true },\n    { id: 'c', parentId: 'b' },\n  ],\n  expand: (id) => log.push('expand ' + id),\n  loadChildren: (id) => Promise.resolve(void log.push('load ' + id)),\n  scrollTo: (id, position) => void log.push('scroll ' + id + ' ' + position),\n  select: (id) => void log.push('select ' + id),\n});\nawait reveal.scrollToItem([0, 0, 0], { position: 'center', select: true });\nconst missing = await reveal.scrollToItem('zz').then(() => 'resolved', (e: Error) => e.message);\nconst pairs: [string, string][] = [\n  ['Steps for the path 0/0/0', log.join(' > ')],\n  ['Unknown item', missing],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Reveal a nested tree item by path\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A17-F27',
  title: 'Reveal a nested tree item by path',
  description:
    'scrollToItem expands every ancestor, loads lazy children, scrolls the item into place and can focus and select it.',
  expectedBehavior:
    'Ancestors expand in order, the promise resolves after loading and scrolling, and a missing item rejects.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createTreeReveal',
      description: 'Creates scrollToItem for an id or an index path.',
    },
  ],
  sources: gridSources(snippet),
  async render(target) {
    const log: string[] = [];
    const reveal = createTreeReveal({
      nodes: () => [
        { id: 'a', parentId: null },
        { id: 'b', parentId: 'a', lazy: true },
        { id: 'c', parentId: 'b' },
      ],
      expand: (id) => log.push('expand ' + id),
      loadChildren: (id) => Promise.resolve(void log.push('load ' + id)),
      scrollTo: (id, position) =>
        void log.push('scroll ' + id + ' ' + position),
      select: (id) => void log.push('select ' + id),
    });
    await reveal.scrollToItem([0, 0, 0], { position: 'center', select: true });
    const missing = await reveal.scrollToItem('zz').then(
      () => 'resolved',
      (e: Error) => e.message,
    );
    const pairs: [string, string][] = [
      ['Steps for the path 0/0/0', log.join(' > ')],
      ['Unknown item', missing],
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
      label: 'Reveal a nested tree item by path',
    });
    void demo;
  },
} satisfies Example;
