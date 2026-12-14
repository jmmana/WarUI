import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { MsI18n } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A18-F23',
  'Missing translation diagnostics',
  'Keys that no bundle in the chain defines are recorded and reported.',
  [['locale', 'es']],
  {
    actions: [
      [
        'Translate unknown',
        (f) =>
          (() => {
            const seen: string[] = [];
            const i = new MsI18n('es', { onMissing: (k) => seen.push(k) });
            i.t('selectAll');
            i.t('exportCsv');
            return { seen, missing: [...i.missing] };
          })(),
      ],
    ],
  },
);
