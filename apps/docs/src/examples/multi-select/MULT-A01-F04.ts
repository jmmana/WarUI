import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A01-F04',
  'Numeric and Mixed Primitive Type Preservation',
  'Numeric options keep their type: the value array holds numbers, not strings.',
  [],
  {
    options: [1, 2, 3, 5, 8, 13],
    setup: (f) => {
      f.value = [2, 5];
    },
    actions: [['Read value', (f) => ({ value: f.value })]],
  },
);
