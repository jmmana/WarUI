import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F05',
  'React useMultiSelect headless hook',
  'headlessState gives the data a custom list or grid needs.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Kiwi', 'Mango'];
    },
    actions: [
      [
        'State',
        async (f) => {
          f.show();
          await f.updateComplete;
          return f.headlessState();
        },
      ],
    ],
  },
);
