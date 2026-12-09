import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A01-F15',
  'Locked and non-removable values',
  'Canada is locked: it has no remove button and survives Clear.',
  [
    ['multiple', true],
    ['clearable', true],
  ],
  {
    setup: (box) => {
      box.lockedValues = ['Canada'];
      box.values = ['Canada', 'Japan'];
    },
  },
);
