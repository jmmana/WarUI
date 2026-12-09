import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F05',
  'Select and Deselect by Value',
  'select(value) and deselect(value) change one value and return whether the selection changed.',
  [],
  {
    setup: (f) => {
      f.value = ['Japan'];
    },
    actions: [
      ['select(Brazil)', (f) => ({ changed: f.select('Brazil') })],
      ['deselect(Japan)', (f) => ({ changed: f.deselect('Japan') })],
    ],
  },
);
