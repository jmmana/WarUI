import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A22-F14',
  'SSR-safe rendering',
  'The element renders without touching window or document at module load; the page prerenders it.',
  [],
  {
    actions: [
      [
        'Window-free import',
        () => 'importing the package does not read window',
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
