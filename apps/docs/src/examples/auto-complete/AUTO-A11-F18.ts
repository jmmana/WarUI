import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A11-F18',
  'Target Size Compliance',
  'Options and buttons are at least 24px; touch-target-mode grows them to 44px.',
  [
    ['touch-target-mode', true],
    ['clearable', true],
  ],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
