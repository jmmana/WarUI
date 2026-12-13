import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A26-F07',
  'Keyboard guidance table with live key highlighting',
  'keyboardTable lists each key with its action.',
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
      f.value = ['Apple', 'Banana', 'Cherry'];
    },
    actions: [['Table', (f) => ({ keys: f.keyboardTable() })]],
  },
);
