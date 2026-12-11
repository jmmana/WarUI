import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A11-F08',
  'Focus Management on Open, Close and Tab',
  'The input keeps focus on open, pick and close; the caret ends after the text.',
  [['open-on-focus', true]],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
