import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F15',
  'Free-text tag creation with delimiters and duplicate rules',
  'allow-custom: type text and a comma to create a tag.',
  [
    ['multiple', true],
    ['allow-custom', true],
  ],
  {
    setup: (f) => {
      f.options = countries;
      f.selection = ['Germany'];
    },
  },
);
