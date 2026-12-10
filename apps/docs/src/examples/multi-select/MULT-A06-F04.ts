import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { produce } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A06-F04',
  'Select or Deselect an Entire Group',
  'selectGroup(key) and deselectGroup(key) change a whole group at once.',
  [
    ['text-field', 'name'],
    ['value-field', 'name'],
    ['group-by', 'kind'],
  ],
  {
    options: produce,
    setup: (f) => {
      f.show();
    },
    actions: [
      ['selectGroup(Fruit)', (f) => f.selectGroup('Fruit')],
      ['deselectGroup(Fruit)', (f) => f.deselectGroup('Fruit')],
    ],
  },
);
