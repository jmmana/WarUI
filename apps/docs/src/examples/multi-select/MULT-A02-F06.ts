import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { people } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A02-F06',
  'Option description (secondary text)',
  'description-field shows a second line under each option label.',
  [
    ['text-field', 'name'],
    ['value-field', 'id'],
    ['description-field', 'role'],
  ],
  { options: people },
);
