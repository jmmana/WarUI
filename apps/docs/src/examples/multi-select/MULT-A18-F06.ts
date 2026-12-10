import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { MsI18n } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A18-F06',
  'Locale-aware number formatting in counts',
  'Large counts use the digit grouping of the locale.',
  [['locale', 'es']],
  {
    actions: [
      ['1234567 in es', (f) => new MsI18n('es').count(1234567)],
      ['1234567 in en', (f) => new MsI18n('en').count(1234567)],
      ['in de', (f) => new MsI18n('de').count(1234567)],
    ],
  },
);
