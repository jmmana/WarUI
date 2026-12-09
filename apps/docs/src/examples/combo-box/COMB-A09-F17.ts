import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A09-F17',
  'Bidi-safe match highlighting',
  'Match highlighting keeps the bidirectional order of mixed text: type "tel".',
  [['highlight', true]],
  { options: ['שלום (Tel Aviv)', 'تل Tell 12', 'Haifa (חיפה)'] },
);
