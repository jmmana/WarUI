import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { people } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A02-F04',
  'Accessor functions for computed label and value',
  'getOptionLabel and getOptionValue compute label and value from each record.',
  [],
  {
    options: people,
    setup: (f) => {
      f.getOptionLabel = (o) =>
        String((o as { name: string }).name).toUpperCase();
      f.getOptionValue = (o) => (o as { id: string }).id;
      f.value = ['ada'];
    },
    actions: [['Read value', (f) => ({ value: f.value })]],
  },
);
