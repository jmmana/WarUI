import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { produce } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A06-F13',
  'Group Selection Count Badges',
  'group-count shows how many options of each group are selected.',
  [
    ['text-field', 'name'],
    ['value-field', 'name'],
    ['group-by', 'kind'],
    ['group-count', true],
  ],
  {
    options: produce,
    setup: (f) => {
      f.show();
    },
  },
);
