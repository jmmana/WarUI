import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F08',
  'Minimum selection and required validation',
  'min-selected 2 keeps the field invalid until two are chosen.',
  [
    ['multiple', true],
    ['min-selected', '2'],
  ],
  {
    actions: [['Valid?', (f) => ({ invalid: f.invalid })]],
    setup: (f) => {
      f.options = countries;
      f.selection = [];
    },
  },
);
