import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { people } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A02-F07',
  'Value binding modes and identity (valuePrimitive, trackBy)',
  'With value-field the committed value is the id string, not the whole object; the button reads it back.',
  [
    ['text-field', 'name'],
    ['value-field', 'id'],
    ['value', 'frida'],
  ],
  {
    options: people,
    actions: [
      ['Read value', (f) => ({ value: f.value, option: f.selectedOption })],
    ],
  },
);
