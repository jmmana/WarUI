import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A09-F21',
  'Multi-Value Token Typeahead',
  'In multiple mode the completion applies to the token being typed.',
  [
    ['autofill', 'inline'],
    ['multiple', true],
    ['free-solo', true],
  ],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
