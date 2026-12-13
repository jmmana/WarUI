import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A17-F19',
  'Focus Ring Tokens',
  '--war-ac-focus-width, -color and -offset restyle the focus ring of the input and options.',
  [],
  {
    setup: (f) => {
      f.options = countries;
      f.style.setProperty('--war-ac-focus-width', '3px');
    },
  },
);
