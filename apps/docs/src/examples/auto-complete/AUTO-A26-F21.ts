import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import { autoCompleteUpgradeConfig } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A26-F21',
  'Version upgrade assistant and deprecation warnings',
  'Deprecated option names are renamed and listed.',
  [],
  {
    actions: [
      [
        'Upgrade config',
        () =>
          autoCompleteUpgradeConfig({ minLength: 2, delay: 200, source: 'x' }),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
