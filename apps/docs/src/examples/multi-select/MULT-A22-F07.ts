import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A22-F07',
  'Stable identity via optionKey',
  'optionKey keeps selection when new object instances replace the data.',
  [['option-key', 'id']],
  {
    setup: (f) => {
      f.valueField = 'id';
      f.textField = 'name';
      f.options = [
        { id: 1, name: 'One' },
        { id: 2, name: 'Two' },
      ];
      f.value = [1];
    },
    actions: [
      [
        'Replace instances',
        (f) => {
          f.options = [
            { id: 1, name: 'One' },
            { id: 2, name: 'Two' },
          ];
          return { value: f.value };
        },
      ],
    ],
  },
);
