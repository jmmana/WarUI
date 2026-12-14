import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F22',
  'Cross-adapter API and event parity matrix',
  'parity lists each option and event with its name in every adapter.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Kiwi', 'Mango'];
    },
    actions: [
      [
        'Matrix',
        (f) => ({
          rows: f.parity(['maxSelected', 'placeholder'], ['change', 'open']),
        }),
      ],
    ],
  },
);
