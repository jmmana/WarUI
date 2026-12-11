import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A12-F13',
  'Hide or Close When the Input Leaves View',
  'hide-when-detached hides the list while the input is scrolled out; data-anchor-hidden is set.',
  [['hide-when-detached', true]],
  {
    actions: [['Reposition', (f) => f.reposition()]],
    setup: (f) => {
      f.options = countries;
    },
  },
);
