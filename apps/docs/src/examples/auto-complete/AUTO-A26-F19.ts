import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import { autoCompleteFromDatalist } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A26-F19',
  'Migration guide: from native datalist',
  'A datalist maps to options, freeSolo and minChars 0.',
  [],
  {
    actions: [
      [
        'Translate a datalist',
        () =>
          autoCompleteFromDatalist({
            list: ['Berlin', 'Lima'],
            placeholder: 'City',
          }),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
