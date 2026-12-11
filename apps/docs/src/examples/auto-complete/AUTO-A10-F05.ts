import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A10-F05',
  'PageUp/PageDown page jumps',
  'page-jump 4 moves the active option four rows per key.',
  [['page-jump', '4']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
