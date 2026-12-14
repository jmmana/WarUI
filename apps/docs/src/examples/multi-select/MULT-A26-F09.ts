import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A26-F09',
  'Option data shapes and accessors',
  'Strings, numbers and objects with text-field and value-field all work.',
  [],
  {
    setup: (f) => {
      f.valueField = 'id';
      f.textField = 'name';
      f.options = [
        { id: 1, name: 'One' },
        { id: 2, name: 'Two' },
      ];
    },
    actions: [
      [
        'Strings',
        (f) => {
          f.valueField = '';
          f.textField = '';
          f.options = ['a', 'b'];
        },
      ],
      [
        'Objects',
        (f) => {
          f.valueField = 'id';
          f.textField = 'name';
          f.options = [{ id: 1, name: 'One' }];
        },
      ],
    ],
  },
);
