import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A22-F11',
  'Debounced local filtering',
  'Typing over 20,000 options filters after the debounce, not on every key.',
  [['debounce', '150'], ['virtual-scroll', true]],
  {
    setup: (f) => {
      f.options = Array.from(
        { length: 20000 },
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
