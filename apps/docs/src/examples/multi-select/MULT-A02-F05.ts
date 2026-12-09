import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { people } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A02-F05',
  'Disabled options via field or predicate',
  'disabled-field marks options that are listed but cannot be chosen (Hedy Lamarr).',
  [
    ['text-field', 'name'],
    ['value-field', 'id'],
    ['disabled-field', 'locked'],
  ],
  { options: people },
);
