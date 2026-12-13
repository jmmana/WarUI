import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A15-F09',
  'Minimum and maximum items (multi-select)',
  'min-items 2 and max-items 3 report range errors.',
  [
    ['multiple', true],
    ['min-items', '2'],
    ['max-items', '3'],
    ['error-timing', 'input'],
  ],
  {
    actions: [['Errors', (f) => f.errors]],
    setup: (f) => {
      f.options = countries;
    },
  },
);
