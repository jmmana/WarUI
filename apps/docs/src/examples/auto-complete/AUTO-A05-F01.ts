import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { people } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A05-F01',
  'Default Option Rendering from Data Fields',
  'Option objects render their name field; the value is not shown.',
  [
    ['text-field', 'name'],
    ['value-field', 'id'],
  ],
  { options: people },
);
