import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { produce } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A06-F01',
  'Group suggestions by a data field',
  'group-by names the option field used for group headings; headers cannot be chosen.',
  [
    ['group-by', 'kind'],
    ['text-field', 'name'],
  ],
  { options: produce },
);
