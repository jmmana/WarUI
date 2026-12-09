import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A01-F17',
  'Change event contract with reason codes',
  'war-change reports why the value changed. Select with Enter or a click, then clear, and read the reason in the log.',
  [
    ['clearable', true],
    ['allow-custom', true],
  ],
);
