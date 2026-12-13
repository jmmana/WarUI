import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F10',
  'Angular signals and model() two-way binding',
  'subscribe lets a signal mirror the count without polling.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Kiwi', 'Mango'];
    },
    actions: [
      [
        'Subscribe',
        (f) => {
          const seen: number[] = [];
          f.subscribe(
            (n: number) => seen.push(n),
            (s) => s.count,
          );
          f.value = ['Apple'];
          return { seen };
        },
      ],
    ],
  },
);
