import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { MsI18n } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A18-F05',
  'Pluralized selected-count summary',
  'The count message picks the plural form of the locale.',
  [['locale', 'es']],
  {
    actions: [
      ['Count in Spanish', (f) => [1, 2].map((n) => new MsI18n('es').count(n))],
      ['Count in English', (f) => [1, 2].map((n) => new MsI18n('en').count(n))],
    ],
  },
);
