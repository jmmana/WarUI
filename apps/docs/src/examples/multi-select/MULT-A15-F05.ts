import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F05',
  'Error Message Display and Customization',
  'A required field with max-selected 3 shows its error below the field, linked by aria-describedby; custom text overrides the default.',
  [
    ['required', true],
    ['max-selected', '3'],
    ['validate-on', 'change'],
  ],
  {
    setup: (f) => {
      f.errorMessages = { max: 'Pick {n} at most, please.' };
      f.markAsTouched();
    },
    actions: [
      [
        'Exceed max',
        async (f) => {
          f.value = ['Japan', 'Brazil', 'Canada', 'Mexico'];
          await f.updateComplete;
          return { message: f.validationMessage };
        },
      ],
    ],
  },
);
