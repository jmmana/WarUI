import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A19-F06',
  'autocapitalize, autocorrect and spellcheck control',
  'Text assistance is switched off for codes and names.',
  [
    ['auto-capitalize', 'none'],
    ['auto-correct', 'off'],
  ],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
