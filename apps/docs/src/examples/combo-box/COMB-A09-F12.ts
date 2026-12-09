import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A09-F12',
  'Grapheme- and word-aware matching for complex scripts',
  'Word-start matching breaks Japanese and Thai text into words without spaces.',
  [
    ['locale', 'ja'],
    ['filter-mode', 'wordStart'],
  ],
  { options: ['東京都庁', '京都駅', '大阪城'] },
);
