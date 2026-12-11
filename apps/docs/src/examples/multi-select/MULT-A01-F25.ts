import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { people } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A01-F25',
  'TypeScript Generic Value Typing',
  'Values are typed by the option type; the field holds numeric ids.',
  [],
  {
    options: people,
    setup: (f) => {
      f.valueField = 'id';
      f.value = ['ada'];
    },
    actions: [['Read value', (f) => ({ value: f.value })]],
  },
);
