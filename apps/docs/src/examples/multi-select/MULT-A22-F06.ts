import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A22-F06',
  'Memoized option rendering',
  'Rows keep their DOM when the option list is replaced with equal data.',
  [['virtual-scroll', true]],
  {
    setup: (f) => {
      f.options = Array.from(
        { length: 1000 },
        (_, i) => `Item ${String(i).padStart(6, '0')}`,
      );
    },
    actions: [
      [
        'Replace with equal data',
        (f) => {
          f.options = [...(f.options as string[])];
        },
      ],
    ],
  },
);
