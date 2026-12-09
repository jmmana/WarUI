import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { people } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A02-F03',
  'Object items with textField and valueField',
  'Option objects declare which fields hold the label and the value.',
  [
    ['text-field', 'name'],
    ['value-field', 'id'],
  ],
  { options: people },
);
