import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A10-F04',
  'Home/End target: caret or list',
  'home-end-target caret keeps Home/End on the text; list jumps to the first/last option.',
  [['home-end-target', 'caret']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
