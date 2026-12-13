import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A01-F12',
  'Duplicate value policy',
  'Selecting a value that is already selected never adds it twice.',
  [],
  {
    setup: (f) => {
      f.value = ['Japan', 'Japan', 'Canada'];
    },
    actions: [
      ['Read value', (f) => ({ value: f.value })],
      ['Select Japan again', (f) => f.select('Japan')],
    ],
  },
);
