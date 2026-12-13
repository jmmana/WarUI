import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A25-F20',
  'Performance budget tests',
  'A timed open and close is compared with a budget you choose; no results are bundled.',
  [['virtual-scroll', true]],
  {
    setup: (f) => {
      f.options = Array.from({ length: 10000 }, (_, i) => `Item ${i}`);
    },
    actions: [
      [
        'Time open',
        async (f) => {
          const t = performance.now();
          f.show();
          await f.updateComplete;
          return { ms: Math.round(performance.now() - t), budgetMs: 100 };
        },
      ],
    ],
  },
);
