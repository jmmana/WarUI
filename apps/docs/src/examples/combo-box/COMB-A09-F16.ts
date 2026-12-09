import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A09-F16',
  'Bidirectional text isolation in options',
  'Each label is isolated, so mixed Hebrew, Arabic and Latin names keep their punctuation.',
  [],
  { options: ['שלום (Tel Aviv)', 'مرحبا - Dubai', 'Haifa (חיפה)'] },
);
