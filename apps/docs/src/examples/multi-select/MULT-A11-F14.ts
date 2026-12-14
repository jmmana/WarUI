import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A11-F14',
  'Off-main-thread filtering in a Web Worker',
  'Large lists filter in slices that yield to input between chunks.',
  [['filter-worker', true], ['virtual-scroll', true]],
  {
    setup: (f) => {
      f.options = Array.from(
        { length: 300000 },
        (_, i) => `Item ${String(i).padStart(6, '0')}`,
      );
    },
    actions: [
      [
        'Filter "0042"',
        async (f) => {
          const t = performance.now();
          const hits = await f.filterOffThread('0042');
          return { hits: hits.length, ms: Math.round(performance.now() - t) };
        },
      ],
    ],
  },
);
