import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { produce } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A06-F14',
  'Filtering with Groups',
  'Typing filters inside the groups and hides groups that end up empty.',
  [
    ['text-field', 'name'],
    ['value-field', 'name'],
    ['group-by', 'kind'],
  ],
  { options: produce },
);
