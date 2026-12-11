import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A12-F16',
  'Reduced Motion Respect',
  'With prefers-reduced-motion the animation is removed.',
  [
    ['animation', 'fade'],
    ['respect-reduced-motion', true],
  ],
  {
    actions: [['Reposition', (f) => f.reposition()]],
    setup: (f) => {
      f.options = countries;
    },
  },
);
