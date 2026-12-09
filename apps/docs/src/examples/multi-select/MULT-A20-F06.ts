import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F06',
  'Replace Entire Value with setValue/getValue',
  'value is read and replaced as a whole; selectedValues returns the same list read-only.',
  [],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
    actions: [
      [
        'Replace',
        (f) => {
          f.value = ['Canada'];
          return { value: f.value };
        },
      ],
      ['Read selectedValues', (f) => ({ selectedValues: f.selectedValues })],
    ],
  },
);
