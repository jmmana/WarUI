import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A26-F17',
  'Custom option and chip templates across frameworks',
  'optionTemplate and tagTemplate customize rendering in every adapter.',
  [],
  {
    setup: (f) => {
      f.options = ['Ada', 'Grace'];
      f.tagTemplate = (_v, label) => `${label} (user)`;
    },
    actions: [
      [
        'Open',
        (f) => {
          f.show();
        },
      ],
    ],
  },
);
