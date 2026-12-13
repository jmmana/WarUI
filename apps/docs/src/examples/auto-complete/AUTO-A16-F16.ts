import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A16-F16',
  'Search-Field Variant',
  'field-variant search adds a magnifier; free text is accepted.',
  [
    ['field-variant', 'search'],
    ['free-solo', true],
    ['placeholder', 'Search...'],
  ],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
