import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A01-F26',
  'Form state restoration',
  'On restore the serialized value goes through deserializeValue (identity here).',
  [['name', 'country']],
  {
    options: countries,
    form: true,
    setup: (f) => {
      f.deserializeValue = (s) => s;
    },
    actions: [
      [
        'Restore Japan',
        (f) => {
          f.formStateRestoreCallback('Japan');
          return { value: f.selectedValue };
        },
      ],
    ],
  },
);
