import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { people } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A02-F01',
  'Static array of object options',
  'Options are objects; text-field picks the label shown in the list and on the chips.',
  [
    ['text-field', 'name'],
    ['value-field', 'id'],
  ],
  { options: people },
);
