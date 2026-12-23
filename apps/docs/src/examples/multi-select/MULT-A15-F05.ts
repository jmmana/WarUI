import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F05',
  'Error Message Display and Customization',
  'The error shows below the field, linked by aria-describedby. errorMessages replaces the text, errorPlacement="tooltip" floats it, errorTemplate draws it and a Spanish locale translates it.',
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
      [
        'Tooltip',
        (f) => {
          f.errorPlacement = 'tooltip';
        },
      ],
    ],
  },
);
