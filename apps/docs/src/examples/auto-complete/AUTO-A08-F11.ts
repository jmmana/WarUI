import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A08-F11',
  'Configurable delimiters and keys',
  'Semicolon, space and a pattern all split tokens.',
  [
    ['multiple', true],
    ['free-solo', true],
  ],
  {
    setup: (f) => {
      f.options = countries;
      f.tokenSeparatorPattern = /[;, ]/;
    },
  },
);
