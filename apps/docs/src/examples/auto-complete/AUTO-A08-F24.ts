import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A08-F24',
  'Screen reader announcements for create and tokenize',
  'The live region says what was created, rejected or tokenized.',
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
