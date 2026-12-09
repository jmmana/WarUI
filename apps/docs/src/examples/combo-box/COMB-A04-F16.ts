import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A04-F16',
  'Select All / Deselect All Action',
  'The first row selects or deselects every option that matches the filter.',
  [
    ['multiple', true],
    ['checkboxes', true],
    ['select-all', true],
    ['max-chips', '3'],
  ],
);
