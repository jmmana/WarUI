import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A16-F24',
  'Touched, dirty and form reset states',
  'resetToDefault restores the default value and clears touched and dirty.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
      f.defaultValue = ['Apple'];
      f.value = ['Apple'];
    },
    actions: [
      [
        'Change',
        (f) => {
          f.value = ['Banana'];
          return { dirty: f.dirty };
        },
      ],
      [
        'Reset',
        (f) => {
          f.resetToDefault();
          return { value: f.value, dirty: f.dirty, touched: f.touched };
        },
      ],
    ],
  },
);
