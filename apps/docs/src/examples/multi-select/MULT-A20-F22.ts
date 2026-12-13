import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F22',
  'State subscriptions with selectors',
  'subscribe notifies only when the selected slice changes.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 20 }, (_, i) => `Fruit ${i + 1}`);
    },
    actions: [
      [
        'Subscribe count',
        (f) => {
          const seen: number[] = [];
          f.subscribe(
            (n: number) => seen.push(n),
            (s) => s.count,
          );
          f.value = ['Fruit 1'];
          f.value = ['Fruit 1', 'Fruit 2'];
          return { listening: true };
        },
      ],
    ],
  },
);
