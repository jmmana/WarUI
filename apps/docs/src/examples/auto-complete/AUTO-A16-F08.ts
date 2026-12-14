import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A16-F08',
  'Prefix Slot',
  'prefix-text (or slot prefix) adds context before the text.',
  [['prefix-text', 'Ship to']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
