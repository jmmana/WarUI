import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A10-F08',
  'Alt+ArrowDown / Alt+ArrowUp open and close',
  'Alt+ArrowDown opens without moving the active option; Alt+ArrowUp closes.',
  [],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
