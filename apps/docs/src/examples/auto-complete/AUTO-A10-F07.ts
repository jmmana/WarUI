import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { produce } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A10-F07',
  'Skipping disabled options and group headers',
  'Arrow keys skip group headings and disabled options (Spinach).',
  [
    ['group-by', 'kind'],
    ['text-field', 'name'],
    ['disabled-field', 'locked'],
  ],
  { options: produce },
);
