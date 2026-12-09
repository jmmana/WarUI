import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A05-F11',
  'Duplicate prevention',
  'Creating a value that is already selected is refused as a duplicate.',
  [
    ['multiple', true],
    ['creatable', true],
  ],
  {
    setup: (box) => {
      box.values = ['Canada', 'Japan', 'Mexico'];
    },
  },
);
