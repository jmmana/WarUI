import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A22-F10',
  'Framework switcher parity playground',
  'One configuration: the element renders it, and the wrappers receive the same attributes.',
  [
    ['placeholder', 'Same everywhere'],
    ['clearable', true],
  ],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
