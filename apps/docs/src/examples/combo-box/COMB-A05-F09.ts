import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A05-F09',
  'Maximum tag count',
  'A maximum of three tags; further ones are refused.',
  [
    ['multiple', true],
    ['max-selected', '3'],
    ['creatable', true],
  ],
  {
    setup: (box) => {
      box.values = ['Canada', 'Japan', 'Mexico'];
    },
  },
);
