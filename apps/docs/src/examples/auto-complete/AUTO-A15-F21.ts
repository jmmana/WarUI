import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A15-F21',
  'Submit-time error summary and focus management',
  'reportValidity marks a submit attempt, shows errors and focuses the field.',
  [['required', true]],
  {
    actions: [['Submit', (f) => f.reportValidity()]],
    setup: (f) => {
      f.options = countries;
    },
  },
);
