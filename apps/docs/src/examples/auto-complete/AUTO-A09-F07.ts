import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A09-F07',
  'Ghost-Text Hint',
  'autofill ghost shows the suffix dimmed; the real value stays as typed.',
  [['autofill', 'ghost']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
