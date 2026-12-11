import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A08-F09',
  'Normalization before create',
  'entry-case lower plus collapsed whitespace before validation and duplicate checks.',
  [
    ['multiple', true],
    ['free-solo', true],
  ],
  ['entry-case', 'lower'],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
