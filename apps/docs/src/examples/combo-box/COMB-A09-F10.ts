import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A09-F10',
  'IME composition-aware filtering',
  'Type with an input method: the text is committed when composition ends; the log shows what was filtered.',
  [['locale', 'ja']],
  { options: ['東京', '京都', '大阪', 'とうきょう'] },
);
