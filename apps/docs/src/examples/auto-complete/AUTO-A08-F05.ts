import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A08-F05',
  'Custom create row template and position',
  'createOptionLabel and create-position top.',
  [
    ['creatable', true],
    ['create-position', 'top'],
  ],
  {
    setup: (f) => {
      f.options = countries;
      f.createOptionLabel = (t) => `+ New country: ${t}`;
    },
  },
);
