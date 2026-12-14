import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import { autoCompleteDatasetAdvisories } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A26-F24',
  'Performance advisories for large datasets',
  'Advice on virtualization, server filtering, result caps and debounce.',
  [],
  {
    actions: [
      ['20,000 options', () => autoCompleteDatasetAdvisories({ size: 20000 })],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
