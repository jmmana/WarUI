import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F05',
  'Intl.NumberFormat for counts and numeric UI',
  "Counts use the locale's digits and grouping (try ar or de).",
  [
    ['locale', 'de'],
    ['show-total', true],
  ],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
