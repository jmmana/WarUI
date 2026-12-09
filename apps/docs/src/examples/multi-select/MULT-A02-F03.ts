import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { people } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A02-F03',
  'Field mapping for label and value',
  'text-field and value-field map any object shape onto label and value.',
  [
    ['text-field', 'name'],
    ['value-field', 'team'],
  ],
  { options: people },
);
