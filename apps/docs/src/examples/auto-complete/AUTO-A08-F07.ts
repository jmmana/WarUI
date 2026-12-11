import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A08-F07',
  'Synchronous validation of created entries',
  'validateEntry accepts only e-mail like text and returns a message otherwise.',
  [
    ['multiple', true],
    ['free-solo', true],
  ],
  {
    setup: (f) => {
      f.options = countries;
      f.validateEntry = (t) =>
        /^\S+@\S+\.\S+$/.test(t) ? true : 'not an e-mail';
    },
  },
);
