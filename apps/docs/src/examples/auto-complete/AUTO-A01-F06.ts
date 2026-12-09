import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { people } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A01-F06',
  'Display text mapping for object values',
  'Options are objects: the input shows the name field while the value is the id.',
  [
    ['text-field', 'name'],
    ['value-field', 'id'],
    ['value', 'grace'],
  ],
  { options: people, actions: [['Read value', (f) => ({ value: f.value })]] },
);
