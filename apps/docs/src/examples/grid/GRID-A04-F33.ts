import { mountGridDemo } from './_demo/index.js';
import {
  createBidirectionalCursors,
  restoreAnchorScroll,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createBidirectionalCursors, restoreAnchorScroll } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst c = createBidirectionalCursors<string>();\nc.start({ rows: ['r10', 'r11', 'r12'], previousCursor: 'before-10', nextCursor: 'after-12' });\nconst anchor = { key: 'r11', offset: 14 };\nconst scrollBefore = 30 * 1 - anchor.offset;\nc.prepend({ rows: ['r7', 'r8', 'r9'], previousCursor: 'before-7' });\nconst scrollAfter = restoreAnchorScroll(c.rows(), (r) => r, anchor, 30);\nreturn [\n  ['Rows', c.rows().join(', ')],\n  ['Cursors', JSON.stringify(c.cursors())],\n  ['Scroll before the prepend', String(scrollBefore) + ' px'],\n  ['Scroll after, same anchor offset', String(scrollAfter) + ' px'],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Bidirectional cursor scrolling\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A04-F33',
  title: 'Bidirectional cursor scrolling',
  description:
    'Independent previous and next cursors surround a starting page. Prepending rows restores the same keyed anchor and pixel offset.',
  expectedBehavior:
    'Both directions load their own cursor, and after a prepend the anchor row stays under the same pixel.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createBidirectionalCursors',
      description: 'Window of rows with previous and next cursors.',
    },
    {
      kind: 'Function',
      name: 'restoreAnchorScroll',
      description: 'Scroll position that keeps an anchor row where it was.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const c = createBidirectionalCursors<string>();
      c.start({
        rows: ['r10', 'r11', 'r12'],
        previousCursor: 'before-10',
        nextCursor: 'after-12',
      });
      const anchor = { key: 'r11', offset: 14 };
      const scrollBefore = 30 * 1 - anchor.offset;
      c.prepend({ rows: ['r7', 'r8', 'r9'], previousCursor: 'before-7' });
      const scrollAfter = restoreAnchorScroll(c.rows(), (r) => r, anchor, 30);
      return [
        ['Rows', c.rows().join(', ')],
        ['Cursors', JSON.stringify(c.cursors())],
        ['Scroll before the prepend', String(scrollBefore) + ' px'],
        ['Scroll after, same anchor offset', String(scrollAfter) + ' px'],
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
      label: 'Bidirectional cursor scrolling',
    });
    void demo;
  },
} satisfies Example;
