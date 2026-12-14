import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A26-F13',
  'Form integration and validation',
  'name, required and min-selected give a native form value and validity.',
  [
    ['name', 'fruits'],
    ['required', true],
    ['min-selected', '2'],
  ],
  {
    setup: (f) => {
      f.options = [
        'Apple',
        'Banana',
        'Cherry',
        'Date',
        'Elderberry',
        'Fig',
        'Grape',
        'Honeydew',
      ];
    },
    actions: [
      ['Validity', (f) => ({ valid: f.checkValidity() })],
      [
        'Select two',
        (f) => {
          f.value = ['Apple', 'Fig'];
          return { valid: f.checkValidity() };
        },
      ],
    ],
  },
);
