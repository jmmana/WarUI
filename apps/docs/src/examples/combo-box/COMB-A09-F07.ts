import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A09-F07',
  'Accent- and case-insensitive locale filtering',
  'Typing "sao" or "SAO" finds São Tomé.',
  [
    ['ignore-diacritics', true],
    ['locale', 'pt'],
  ],
);
