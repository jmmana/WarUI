import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { produce } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A03-F20',
  'Filtering Grouped Items',
  'Filtering keeps the group headings and drops groups with no match.',
  [
    ['group-by', 'kind'],
    ['text-field', 'name'],
  ],
  { options: produce },
);
