import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { people } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A02-F10',
  'Stable option identity with optionKey',
  'optionKey keeps the selection when the list is replaced by new objects.',
  [],
  {
    options: people,
    setup: (f) => {
      f.valueField = 'id';
      f.optionKey = 'id';
      f.value = ['ada'];
    },
    actions: [['Read value', (f) => ({ value: f.value })]],
  },
);
