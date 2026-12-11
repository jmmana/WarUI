import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A22-F04',
  'React adapter: controlled and uncontrolled',
  'The same element is driven with value (controlled) or its own state (uncontrolled); the wrappers map this to value/defaultValue.',
  [['value', 'Japan']],
  {
    actions: [
      [
        'Set value from outside',
        (f) => {
          f.value = 'Canada';
          return f.value;
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
