import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A01-F11',
  'Empty value representation (null handling)',
  'With nothing selected the value is an empty string; clearing returns to the same state.',
  [['clearable', true]],
  {
    actions: [
      ['Read value', (f) => ({ value: f.value })],
      [
        'Clear',
        (f) => {
          f.clear();
          return { value: f.value };
        },
      ],
    ],
  },
);
