import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A10-F10',
  'Custom clear icon',
  'Replace the clear mark.',
  [
    ['clearable', true],
    ['clear-icon', '⌫'],
    ['default-value', 'Japan'],
  ],
);
