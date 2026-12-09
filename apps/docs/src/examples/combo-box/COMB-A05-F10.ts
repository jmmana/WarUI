import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A05-F10',
  'Free-text tag creation',
  'Free text becomes a tag on Enter.',
  [
    ['multiple', true],
    ['creatable', true],
  ],
  {
    options: [],
    setup: (box) => {
      box.values = ['urgent'];
    },
  },
);
