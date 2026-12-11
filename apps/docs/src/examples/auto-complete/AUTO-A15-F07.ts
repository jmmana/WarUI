import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A15-F07',
  'Pattern rule for free-text values',
  'pattern accepts only digits for typed values.',
  [['free-solo', true]],
  {
    actions: [['Errors', (f) => f.errors]],
    setup: (f) => {
      f.options = countries;
      f.pattern = /^\d+$/;
      f.patternMessage = 'Digits only';
    },
  },
);
