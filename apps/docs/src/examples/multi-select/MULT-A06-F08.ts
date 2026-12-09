import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { produce } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A06-F08',
  'Collapsible Groups',
  'collapsible-groups adds a button to each header that folds its options.',
  [
    ['text-field', 'name'],
    ['value-field', 'name'],
    ['group-by', 'kind'],
    ['collapsible-groups', true],
  ],
  {
    options: produce,
    setup: (f) => {
      f.show();
    },
  },
);
