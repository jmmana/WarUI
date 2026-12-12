import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A09-F16',
  'Paste Handling',
  'autofill-on-paste is off: pasted text is not completed.',
  [
    ['autofill', 'inline'],
    ['autofill-on-paste', false],
  ],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
