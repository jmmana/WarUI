import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A04-F03',
  'Separators Between Options',
  'Options with a divider flag draw a separator line.',
  [],
  {
    options: [
      { label: 'Cut' },
      { label: 'Copy' },
      { label: 'Settings', divider: true },
    ],
    setup: (box) => {
      box.textField = 'label';
      box.separatorField = 'divider';
    },
  },
);
