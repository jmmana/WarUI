import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A19-F03',
  'inputmode attribute configuration',
  'keyboard-mode email shows the e-mail keyboard on phones.',
  [['keyboard-mode', 'email']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
