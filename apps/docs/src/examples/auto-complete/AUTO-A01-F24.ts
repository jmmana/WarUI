import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A01-F24',
  'Controlled/uncontrolled mode diagnostics',
  'The initial mode is kept: later value changes are applied through the property and reported.',
  [['value', 'Germany']],
  {
    options: countries,
    actions: [
      [
        'Set Japan',
        (f) => {
          f.value = 'Japan';
          return { value: f.value };
        },
      ],
    ],
  },
);
