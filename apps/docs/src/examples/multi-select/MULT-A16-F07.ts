import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A16-F07',
  'Filled (has-value) state',
  'data-filled appears with the first selection and goes away when emptied.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
    },
    actions: [
      [
        'Select Apple',
        async (f) => {
          f.value = ['Apple'];
          await f.updateComplete;
          return { filled: f.hasAttribute('data-filled') };
        },
      ],
      [
        'Clear',
        async (f) => {
          f.value = [];
          await f.updateComplete;
          return { filled: f.hasAttribute('data-filled') };
        },
      ],
    ],
  },
);
