import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A15-F11',
  'Custom synchronous validators',
  'validators run in order and return a message or null.',
  [['error-timing', 'input']],
  {
    actions: [['Errors', (f) => f.errors]],
    setup: (f) => {
      f.options = countries;
      f.validators = [
        (v, c) => (c.text.startsWith('X') ? 'No X please' : null),
      ];
    },
  },
);
