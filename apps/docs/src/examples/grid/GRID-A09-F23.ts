import { sortRowsInChunks } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountSortDemo } from './_demo/sort-demo.js';

const source =
  "const big = Array.from({ length: 200000 }, (_, i) => ({ id: i + 1, score: (i * 7919) % 100003 }));\nlet shown = big;\nconst { demo } = mountSortDemo(target, big, [\n  { id: 'id', header: 'Id', field: 'id' },\n  { id: 'score', header: 'Score', field: 'score' },\n], {}, { getRows: () => shown });\nconst progress = demo.output('Progress', 'Idle');\ndemo.button('Sort 200,000 rows', () => {\n  void sortRowsInChunks(big, (a, b) => a.score - b.score, {\n    onSortProgress: (f) => (progress.textContent = `${Math.round(f * 100)}%`),\n  }).then((rows) => {\n    shown = rows;\n    demo.refresh();\n  });\n});";

export default {
  featureId: 'GRID-A09-F23',
  title: 'High-Performance Sorting of Large Datasets',
  description:
    'Sort keys are computed once per row and collators are cached. A chunked sort keeps the page responsive on large sets and reports progress.',
  expectedBehavior:
    'Sorting 200,000 rows reports progress and the page stays responsive.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'sortRowsInChunks',
      description: 'Chunked merge sort that yields to the page.',
    },
    { kind: 'Event', name: 'onSortProgress', description: 'Fraction done.' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const big = Array.from({ length: 200000 }, (_, i) => ({
      id: i + 1,
      score: (i * 7919) % 100003,
    }));
    let shown = big;
    const { demo } = mountSortDemo(
      target,
      big,
      [
        { id: 'id', header: 'Id', field: 'id' },
        { id: 'score', header: 'Score', field: 'score' },
      ],
      {},
      { getRows: () => shown },
    );
    const progress = demo.output('Progress', 'Idle');
    demo.button('Sort 200,000 rows', () => {
      void sortRowsInChunks(big, (a, b) => a.score - b.score, {
        onSortProgress: (f) =>
          (progress.textContent = `${Math.round(f * 100)}%`),
      }).then((rows) => {
        shown = rows;
        demo.refresh();
      });
    });
  },
} satisfies Example;
