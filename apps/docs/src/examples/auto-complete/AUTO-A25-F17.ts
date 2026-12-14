import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import { autoCompleteVisualStates } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A25-F17',
  'Visual regression state gallery',
  'The list of states a visual baseline must cover.',
  [],
  {
    actions: [['Visual states', () => [...autoCompleteVisualStates]]],
    setup: (f) => {
      f.options = countries;
    },
  },
);
