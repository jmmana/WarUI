import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F07',
  'Get Selected Option Objects',
  'selectedValues returns the selected values.',
  [],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada'];
    },
    actions: [['selectedValues', (f) => [...f.selectedValues]]],
  },
);
