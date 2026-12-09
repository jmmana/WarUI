import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A11-F13',
  'Scroll Position Restoration on Reopen',
  'Scroll, close and reopen: the list returns to the same position.',
  [
    ['restore-scroll', true],
    ['open-on-focus', true],
  ],
  { options: Array.from({ length: 200 }, (_, i) => `Row ${i + 1}`) },
);
