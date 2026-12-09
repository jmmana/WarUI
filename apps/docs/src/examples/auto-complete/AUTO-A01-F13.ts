import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { people } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A01-F13',
  'Primitive value with object options (value key)',
  'Options are objects but the committed value is the primitive id (value-field).',
  [
    ['text-field', 'name'],
    ['value-field', 'id'],
    ['value', 'ada'],
  ],
  { options: people, actions: [['Read value', (f) => ({ value: f.value })]] },
);
