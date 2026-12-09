import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { people } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A09-F09',
  'Disabled options',
  'Disabled options are dimmed and cannot be selected.',
  [
    ['text-field', 'name'],
    ['value-field', 'id'],
    ['disabled-field', 'locked'],
  ],
  { options: people },
);
