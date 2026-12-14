import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F07',
  'React render props for options and tags',
  'optionTemplate and tagTemplate render custom content for options and chips.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Kiwi', 'Mango'];
      f.tagTemplate = (_value, label) => label;
    },
    actions: [
      [
        'Open',
        (f) => {
          f.show();
        },
      ],
    ],
  },
);
