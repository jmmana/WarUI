import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A09-F09',
  'Locale-specific case folding',
  'With the Turkish locale, "i" matches İstanbul and "ı" matches Isparta.',
  [
    ['locale', 'tr'],
    ['filter-mode', 'startsWith'],
  ],
  { options: ['İstanbul', 'Isparta', 'İzmir', 'Ankara'] },
);
