import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A26-F04',
  'Controlled vs uncontrolled value with state inspector',
  'value drives the field from outside; defaultValue only seeds it.',
  [],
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
      f.defaultValue = ['Cherry'];
      f.value = ['Cherry'];
    },
    actions: [
      [
        'Inspect',
        (f) => ({ value: f.value, dirty: f.dirty, touched: f.touched }),
      ],
      [
        'Set from outside',
        (f) => {
          f.value = ['Apple', 'Fig'];
          return { value: f.value };
        },
      ],
    ],
  },
);
