import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F07',
  'Maximum selection limit',
  'max-selected 2: a third pick is blocked and war-limit is logged.',
  [
    ['multiple', true],
    ['max-selected', '2'],
  ],
  {
    setup: (f) => {
      f.options = countries;
      f.selection = ['Germany'];
    },
  },
);
