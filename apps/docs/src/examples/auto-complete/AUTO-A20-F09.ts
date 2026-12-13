import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A20-F09',
  'Section ordering, headers and per-section limits',
  'order popular before pinned, with a maxTotal.',
  [['open-on-focus', true]],
  {
    setup: (f) => {
      f.options = countries;
      f.emptyQuery = {
        pinned: ['Canada'],
        popular: ['Brazil', 'Japan'],
        order: ['popular', 'pinned'],
        maxTotal: 4,
      };
    },
  },
);
