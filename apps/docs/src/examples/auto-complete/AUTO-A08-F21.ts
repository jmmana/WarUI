import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A08-F21',
  'Distinguish created from predefined entries',
  'Created tokens get the tag-created part; getTokens reports created flags.',
  [
    ['multiple', true],
    ['free-solo', true],
  ],
  {
    actions: [['Tokens', (f) => f.getTokens()]],
    setup: (f) => {
      f.options = countries;
    },
  },
);
