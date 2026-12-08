import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A08-F14',
  'Read-only state',
  'The value is shown and cannot be changed.',
  [
    ['readonly', true],
    ['default-value', 'Japan'],
  ],
);
