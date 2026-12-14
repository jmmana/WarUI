import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F08',
  'Select all and deselect all',
  'The select and clear methods change the selection from code.',
  [],
  {
    actions: [
      ['Select Japan', (f) => f.select('Japan')],
      ['Deselect Japan', (f) => f.deselect('Japan')],
      ['Clear', (f) => f.clear()],
    ],
  },
);
