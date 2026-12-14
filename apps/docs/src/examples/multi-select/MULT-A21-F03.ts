import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F03',
  'React uncontrolled usage with defaultValue',
  'defaultValue seeds the field and name feeds FormData on submit.',
  [['name', 'fruit']],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Kiwi', 'Mango'];
      f.defaultValue = ['Apple'];
      f.value = ['Apple'];
    },
    actions: [
      [
        'Reset to default',
        (f) => {
          f.resetToDefault();
          return { value: f.value };
        },
      ],
    ],
  },
);
