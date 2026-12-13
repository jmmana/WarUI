import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A25-F09',
  'Browser interaction test suite viewer',
  'The harness drives the field like a user: type, key and pick.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
      f.label = 'Fruit';
    },
    actions: [
      [
        'Open and pick',
        async (f) => {
          f.show();
          await f.updateComplete;
          return { open: f.hasAttribute('data-open') };
        },
      ],
    ],
  },
);
