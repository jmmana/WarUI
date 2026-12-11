import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A08-F16',
  'Duplicate comparison rules',
  "duplicateCompare accent-insensitive treats 'Árbol' and 'arbol' as equal.",
  [
    ['multiple', true],
    ['free-solo', true],
  ],
  {
    setup: (f) => {
      f.options = countries;
      f.duplicateCompare = 'accent-insensitive';
    },
  },
);
