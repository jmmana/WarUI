import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { MsI18n } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A18-F26',
  'Per-instance locale on multi-locale pages',
  'Each field carries its own locale, so one page can mix languages.',
  [['locale', 'es']],
  {
    actions: [
      [
        'Compare',
        (f) => [
          new MsI18n('es').t('clearAll'),
          new MsI18n('en').t('clearAll'),
          f.locale,
        ],
      ],
    ],
  },
);
