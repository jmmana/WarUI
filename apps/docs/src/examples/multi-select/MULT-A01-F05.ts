import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { people } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A01-F05',
  'Object Values with a Key Accessor',
  'Options are objects; the value array holds the id of each selected object.',
  [
    ['text-field', 'name'],
    ['value-field', 'id'],
  ],
  {
    options: people,
    setup: (f) => {
      f.value = ['ada', 'grace'];
    },
    actions: [['Read value', (f) => ({ value: f.value })]],
  },
);
