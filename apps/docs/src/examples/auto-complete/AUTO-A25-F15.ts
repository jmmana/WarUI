import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import { autoCompleteAssertContract } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A25-F15',
  'Combobox ARIA contract assertions',
  'Expanded, controls and activedescendant stay consistent.',
  [],
  {
    actions: [
      ['Assert contract', (f) => autoCompleteAssertContract(f.shadowRoot!)],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
