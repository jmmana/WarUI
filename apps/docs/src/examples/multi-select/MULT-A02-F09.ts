import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { people } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A02-F09',
  'Custom value equality',
  'valueEquals makes selection ignore letter case.',
  [],
  {
    options: people,
    setup: (f) => {
      f.valueEquals = (a, b) =>
        String(a).toLowerCase() === String(b).toLowerCase();
      f.value = ['ADA'];
    },
    actions: [['Read value', (f) => ({ value: f.value })]],
  },
);
