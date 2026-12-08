import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';

const source =
  "let glyphs = ['▲', '▼'];\nlet controller: { priority(id: string): number } | undefined;\nconst { grid, sort, demo } = mountSortDemo(target, sortSamples, sortColumns, {}, {\n  decorateHeader: (cell, columnId) => {\n    const rank = controller?.priority(columnId) ?? 0;\n    const mark = cell.querySelector('.wgd-sort');\n    if (!mark || !rank) return;\n    const key = grid.getSortModel()[rank - 1];\n    mark.textContent = `${glyphs[key?.direction === 'desc' ? 1 : 0]}${rank}`;\n  },\n});\ncontroller = sort;\nsort.setSortModel([{ columnId: 'priority', direction: 'asc' }]);\ndemo.select('Icons', [['tri', 'Triangles'], ['arrow', 'Arrows']], (value) => {\n  glyphs = value === 'arrow' ? ['↑', '↓'] : ['▲', '▼'];\n  demo.refresh();\n});";

export default {
  featureId: 'GRID-A09-F04',
  title: 'Sort Direction and Priority Indicators',
  description:
    'Sorted headers show a direction glyph and a priority badge, including when only one column is sorted. Glyphs are replaceable.',
  expectedBehavior:
    'Sorted headers show the chosen glyph and a priority number.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'priority',
      description: 'One-based position of a column in the sort.',
    },
    {
      kind: 'Option',
      name: 'decorateHeader',
      description: 'Replaces the default indicator.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    let glyphs = ['▲', '▼'];
    let controller: { priority(id: string): number } | undefined;
    const { grid, sort, demo } = mountSortDemo(
      target,
      sortSamples,
      sortColumns,
      {},
      {
        decorateHeader: (cell, columnId) => {
          const rank = controller?.priority(columnId) ?? 0;
          const mark = cell.querySelector('.wgd-sort');
          if (!mark || !rank) return;
          const key = grid.getSortModel()[rank - 1];
          mark.textContent = `${glyphs[key?.direction === 'desc' ? 1 : 0]}${rank}`;
        },
      },
    );
    controller = sort;
    sort.setSortModel([{ columnId: 'priority', direction: 'asc' }]);
    demo.select(
      'Icons',
      [
        ['tri', 'Triangles'],
        ['arrow', 'Arrows'],
      ],
      (value) => {
        glyphs = value === 'arrow' ? ['↑', '↓'] : ['▲', '▼'];
        demo.refresh();
      },
    );
  },
} satisfies Example;
