import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A09-F11',
  'IME-safe keyboard commands',
  'Enter and the arrows used to compose characters are not treated as list commands.',
  [['auto-highlight', true]],
  { options: ['東京', '京都', '大阪'] },
);
