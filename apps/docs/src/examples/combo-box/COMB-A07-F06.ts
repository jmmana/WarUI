import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A07-F06',
  'Enter, Tab and Escape Commit Semantics',
  'Enter selects, Tab selects the highlighted option because commit-on-tab is set, Escape closes and then reverts.',
  [
    ['commit-on-tab', true],
    ['default-value', 'Japan'],
  ],
);
