import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A16-F06',
  'Focused state and focus-visible ring',
  'data-focused tracks focus and the ring draws around the field.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
    },
    actions: [
      [
        'Focus',
        (f) => {
          f.focus();
          return { focused: f.hasAttribute('data-focused') };
        },
      ],
    ],
  },
);
