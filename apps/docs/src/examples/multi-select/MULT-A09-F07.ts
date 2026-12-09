import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { people } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A09-F07',
  'Secondary description text',
  'description-field shows secondary text under each option.',
  [
    ['text-field', 'name'],
    ['value-field', 'id'],
    ['description-field', 'role'],
  ],
  { options: people },
);
