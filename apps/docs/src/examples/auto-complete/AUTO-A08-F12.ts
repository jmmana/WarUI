import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A08-F12',
  'Paste tokenizing',
  "Pasting 'a, b, c' makes three tokens in one step.",
  [
    ['multiple', true],
    ['free-solo', true],
  ],
  {
    actions: [['Paste a, b, c', (f) => f.tokenize('a, b, c')]],
    setup: (f) => {
      f.options = countries;
    },
  },
);
