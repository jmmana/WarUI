import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A11-F20',
  'Reduced Motion',
  'With prefers-reduced-motion the component removes transitions and smooth scrolling.',
  [['respect-reduced-motion', true]],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
