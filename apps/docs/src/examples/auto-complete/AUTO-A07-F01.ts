import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F01',
  'Basic multiple selection rendered as chips',
  'multiple turns each pick into a chip in front of the caret.',
  [['multiple', true]],
  {
    setup: (f) => {
      f.options = countries;
      f.selection = ['Germany'];
    },
  },
);
