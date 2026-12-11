import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A12-F12',
  'Scroll Behavior Strategy: Reposition, Close or Block',
  'scroll-behavior close dismisses the list when the page scrolls.',
  [['scroll-behavior', 'close']],
  {
    actions: [['Reposition', (f) => f.reposition()]],
    setup: (f) => {
      f.options = countries;
    },
  },
);
