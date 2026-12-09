import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A09-F08',
  'Unicode normalization of query and options',
  'Full-width and decomposed characters are normalized: type "ABC" or "café".',
  [['locale', 'en']],
  { options: ['ＡＢＣ Trading', 'Cafe\u0301 Central', 'Delta'] },
);
