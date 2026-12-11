import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A15-F10',
  'Per-item validation for chips',
  'Each token goes through a validator; invalid ones are flagged and counted.',
  [
    ['multiple', true],
    ['free-solo', true],
    ['invalid-behavior', 'keep'],
  ],
  {
    actions: [['Tokens', (f) => f.getTokens()]],
    setup: (f) => {
      f.options = countries;
      f.validateEntry = (t) => t.length > 2 || 'too short';
    },
  },
);
