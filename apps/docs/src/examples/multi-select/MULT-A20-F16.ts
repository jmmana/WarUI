import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F16',
  'Batched transactions',
  'batch emits one change and rolls back when the function throws.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 20 }, (_, i) => `Fruit ${i + 1}`);
    },
    actions: [
      [
        'Apply',
        (f) => {
          f.batch(() => {
            f.selectRange(0, 2);
          });
          return { value: f.value };
        },
      ],
      [
        'Throw mid-batch',
        (f) => {
          try {
            f.batch(() => {
              f.selectRange(5, 6);
              throw new Error('stop');
            });
          } catch {
            /* expected */
          }
          return { value: f.value };
        },
      ],
    ],
  },
);
