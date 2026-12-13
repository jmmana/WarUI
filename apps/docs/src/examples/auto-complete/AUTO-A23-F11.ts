import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A23-F11',
  'Strict List versus Free-Text Values in Cells',
  'free-solo accepts unmatched text; the default list rejects it.',
  [['free-solo', true]],
  {
    actions: [['Read', (f) => ({ value: f.selectedValue })]],
    setup: (f) => {
      f.options = countries;
    },
  },
);
