import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A08-F26',
  'IME composition and locale-safe tokenizing',
  'Full-width commas split tokens; separators are ignored during IME composition.',
  [
    ['multiple', true],
    ['free-solo', true],
  ],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
