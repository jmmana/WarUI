import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A12-F11',
  'Scroll Container Awareness',
  'The list follows the input while any ancestor or the page scrolls.',
  [['scroll-behavior', 'reposition']],
  {
    actions: [['Reposition', (f) => f.reposition()]],
    setup: (f) => {
      f.options = countries;
    },
  },
);
