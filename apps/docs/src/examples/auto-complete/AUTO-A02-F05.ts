import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { people } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A02-F05',
  'Disabled items via disabledField',
  'disabled-field marks options that are shown but cannot be chosen (Hedy Lamarr).',
  [
    ['text-field', 'name'],
    ['value-field', 'id'],
    ['disabled-field', 'locked'],
  ],
  { options: people },
);
