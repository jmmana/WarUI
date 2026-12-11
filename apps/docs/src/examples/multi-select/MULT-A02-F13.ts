import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { people } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A02-F13',
  'Duplicate detection and policy',
  'duplicatePolicy first-wins drops repeated ids and reports them.',
  [],
  {
    options: people,
    setup: (f) => {
      f.valueField = 'id';
      f.duplicatePolicy = 'first-wins';
      f.options = [...people, ...people.slice(0, 1)];
    },
    actions: [['Read value', (f) => ({ value: f.value })]],
  },
);
