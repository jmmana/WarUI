import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { produce } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A06-F10',
  'Sticky Group Headers',
  'Group headers stay at the top of the list while its options scroll.',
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
  },
);
