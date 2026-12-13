import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A01-F22',
  'Free-text parsing and normalization',
  'Custom text is trimmed and lowercased; blank text is rejected.',
  [['allow-custom', true]],
  {
    options: countries,
    setup: (f) => {
      f.parseInput = (text) => (text.trim() ? text.trim().toLowerCase() : null);
    },
    actions: [['Read value', (f) => ({ value: f.selectedValue })]],
  },
);
