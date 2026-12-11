import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A15-F17',
  'Fieldset disabling and browser state restore',
  'The field follows a disabled ancestor fieldset and restores its value on form state restore.',
  [['name', 'country']],
  {
    actions: [
      [
        'Restore Japan',
        (f) => {
          f.formStateRestoreCallback('Japan');
          return f.selectedValue;
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
