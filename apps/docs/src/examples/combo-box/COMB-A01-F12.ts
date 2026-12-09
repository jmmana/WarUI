import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A01-F12',
  'Tagging and custom value creation',
  'Type a new name and press Enter or a comma to create a value that is not in the list.',
  [
    ['multiple', true],
    ['creatable', true],
    ['delimiters', ','],
  ],
  {
    setup: (box) => {
      box.values = ['Canada', 'Japan', 'Mexico'];
    },
  },
);
