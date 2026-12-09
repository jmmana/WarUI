import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A01-F02',
  'Controlled value binding',
  'The host sets value; the field shows the matching label and the log reads the value back.',
  [],
  {
    actions: [
      [
        'Set Japan',
        (f) => {
          f.value = 'Japan';
          return { value: f.value };
        },
      ],
      [
        'Set Mexico',
        (f) => {
          f.value = 'Mexico';
          return { value: f.value };
        },
      ],
      ['Read value', (f) => ({ value: f.value })],
    ],
  },
);
