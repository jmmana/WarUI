import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A01-F02',
  'Controlled Mode with value and onChange',
  'The host owns the value: the buttons assign new arrays and the chips follow.',
  [],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
    actions: [
      [
        'Set Canada, Mexico',
        (f) => {
          f.value = ['Canada', 'Mexico'];
          return { value: f.value };
        },
      ],
      [
        'Add Brazil',
        (f) => {
          f.value = [...f.value, 'Brazil'];
          return { value: f.value };
        },
      ],
      ['Read value', (f) => ({ value: f.value })],
    ],
  },
);
