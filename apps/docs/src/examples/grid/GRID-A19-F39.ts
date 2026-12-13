import { mountGridDemo } from './_demo/index.js';
import { createFamilyPins } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createFamilyPins } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst pins = createFamilyPins([\n  { id: 'a', parentId: null },\n  { id: 'a1', parentId: 'a' },\n  { id: 'a1x', parentId: 'a1' },\n  { id: 'a2', parentId: 'a' },\n  { id: 'b', parentId: null },\n]);\npins.pinRow('a1', { includeParents: true, includeChildren: true });\nconst area = pins.area().map((r) => '  '.repeat(r.level) + r.id).join(' / ');\nconst large = pins.pinRow('a', { includeChildren: true, maxChildren: 1 });\npins.unpinRow('a1');\nconst pairs: [string, string][] = [\n  ['Pinned area', area],\n  ['Branch over the limit', String(large.warning)],\n  ['After unpinning a1', pins.pinned().join(', ')],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Pin a row together with its parents or children\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A19-F39',
  title: 'Pin a row together with its parents or children',
  description:
    'Pinning a tree row can also pin its parents or descendants, and unpinning removes the whole set.',
  expectedBehavior:
    'Parents and descendants are pinned on request, the pinned area keeps the hierarchy order and indentation, and unpinning removes the set.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createFamilyPins',
      description:
        'Creates pinRow and unpinRow with includeParents and includeChildren.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pins = createFamilyPins([
      { id: 'a', parentId: null },
      { id: 'a1', parentId: 'a' },
      { id: 'a1x', parentId: 'a1' },
      { id: 'a2', parentId: 'a' },
      { id: 'b', parentId: null },
    ]);
    pins.pinRow('a1', { includeParents: true, includeChildren: true });
    const area = pins
      .area()
      .map((r) => '  '.repeat(r.level) + r.id)
      .join(' / ');
    const large = pins.pinRow('a', { includeChildren: true, maxChildren: 1 });
    pins.unpinRow('a1');
    const pairs: [string, string][] = [
      ['Pinned area', area],
      ['Branch over the limit', String(large.warning)],
      ['After unpinning a1', pins.pinned().join(', ')],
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
      label: 'Pin a row together with its parents or children',
    });
    void demo;
  },
} satisfies Example;
