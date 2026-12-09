import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { people } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A05-F03',
  'Secondary Text Line',
  'description-field adds a second line under each option label.',
  [
    ['text-field', 'name'],
    ['value-field', 'id'],
    ['description-field', 'role'],
  ],
  { options: people },
);
