import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A11-F17',
  'Focus Appearance and Non-Text Contrast',
  'The focus ring and the active option use theme tokens with 3:1 contrast.',
  [],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
