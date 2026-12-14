import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A26-F01',
  'Basic live example with config controls panel',
  'A field with eight fruits; the buttons change placeholder, disabled and clearable.',
  [
    ['placeholder', 'Pick fruits'],
    ['clearable', true],
  ],
  {
    setup: (f) => {
      f.options = [
        'Apple',
        'Banana',
        'Cherry',
        'Date',
        'Elderberry',
        'Fig',
        'Grape',
        'Honeydew',
      ];
    },
    actions: [
      [
        'Disable',
        (f) => {
          f.disabled = !f.disabled;
          return { disabled: f.disabled };
        },
      ],
      [
        'Clearable',
        (f) => {
          f.clearable = !f.clearable;
          return { clearable: f.clearable };
        },
      ],
    ],
  },
);
