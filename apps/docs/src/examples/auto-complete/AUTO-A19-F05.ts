import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A19-F05',
  'Native autocomplete attribute interplay with the suggestion list',
  "native-autocomplete off keeps the browser's own list from covering the suggestions.",
  [['native-autocomplete', 'off']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
