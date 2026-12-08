import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A02-F04',
  'Case-sensitive matching',
  'Matching respects case: C finds Canada, c does not.',
  [
    ['filter-mode', 'startsWith'],
    ['case-sensitive', true],
  ],
);
