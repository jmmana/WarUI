import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A01-F16',
  'Selection limits',
  'At most two countries: a third choice is refused with war-limit.',
  [
    ['multiple', true],
    ['max-selected', '2'],
  ],
  {
    setup: (box) => {
      box.values = ['Canada'];
    },
  },
);
