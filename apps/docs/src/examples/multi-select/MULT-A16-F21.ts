import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A16-F21',
  'Forced colors / high contrast support',
  'Active options keep an outline and selected options an underline in forced-colors mode.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
      f.value = ['Apple'];
    },
    actions: [
      [
        'Show',
        (f) => {
          f.show();
        },
      ],
    ],
  },
);
