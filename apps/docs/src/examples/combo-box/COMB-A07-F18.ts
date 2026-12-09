import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A07-F18',
  'Touch Target Sizing and Mobile Screen-Reader Gestures',
  'On coarse pointers options and remove buttons grow to at least 44 pixels.',
  [['multiple', true]],
  {
    setup: (box) => {
      box.values = ['Canada', 'Japan', 'Mexico'];
    },
  },
);
