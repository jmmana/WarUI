import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A26-F03',
  'Copy and reset actions',
  'Copy takes the snippet text; resetToDefault restores the default value.',
  [],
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
      f.defaultValue = ['Apple'];
      f.value = ['Apple'];
    },
    actions: [
      [
        'Change',
        (f) => {
          f.value = ['Fig'];
          return { value: f.value };
        },
      ],
      [
        'Reset',
        (f) => {
          f.resetToDefault();
          return { value: f.value };
        },
      ],
    ],
  },
);
