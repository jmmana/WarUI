import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A22-F07',
  'Vue adapter with v-model and slots',
  'v-model maps to value plus war-change; the action simulates the round trip.',
  [['value', 'Japan']],
  {
    actions: [
      [
        'Two-way update',
        (f) => {
          f.value = 'Brazil';
          return f.selectedValue;
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
