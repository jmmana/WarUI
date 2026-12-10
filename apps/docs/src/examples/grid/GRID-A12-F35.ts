import { mountGridDemo } from './_demo/index.js';
import { createMergedRects } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createMergedRects } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst m = createMergedRects();\nm.merge({ top: 0, left: 0, bottom: 1, right: 2 });\nconst overlap = m.merge({ top: 1, left: 2, bottom: 3, right: 3 });\nreturn [\n  ['Merge A1:C2', 'done'],\n  ['Merge C2:D4 (overlaps)', overlap ? 'done' : 'refused'],\n  ['Anchor of B2', JSON.stringify(m.anchorOf(1, 1))],\n  ['B2 is covered', String(m.isCovered(1, 1))],\n  ['Merges', String(m.list().length)],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Persistent merged rectangles\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A12-F35',
  title: 'Persistent merged rectangles',
  description:
    'An explicit span model merges and unmerges rectangles, with an anchor policy for navigation and clipboard operations.',
  expectedBehavior:
    'Covered cells resolve to the anchor cell, overlapping merges are refused, and unmerge restores the individual cells.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createMergedRects',
      description: 'Span model of merged rectangles.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const m = createMergedRects();
      m.merge({ top: 0, left: 0, bottom: 1, right: 2 });
      const overlap = m.merge({ top: 1, left: 2, bottom: 3, right: 3 });
      return [
        ['Merge A1:C2', 'done'],
        ['Merge C2:D4 (overlaps)', overlap ? 'done' : 'refused'],
        ['Anchor of B2', JSON.stringify(m.anchorOf(1, 1))],
        ['B2 is covered', String(m.isCovered(1, 1))],
        ['Merges', String(m.list().length)],
      ];
    };
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Persistent merged rectangles',
    });
    void demo;
  },
} satisfies Example;
