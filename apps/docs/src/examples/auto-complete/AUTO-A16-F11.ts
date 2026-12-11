import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A16-F11',
  'Clear Button Visibility Modes',
  'clear-visibility hover shows the clear button only on hover or focus.',
  [
    ['clearable', true],
    ['clear-visibility', 'hover'],
    ['value', 'Germany'],
  ],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
