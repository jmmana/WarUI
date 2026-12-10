import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { MsI18n } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A18-F22',
  'Lazy-loaded message bundles',
  'A locale bundle is fetched the first time it is needed, then reused.',
  [['locale', 'es']],
  {
    actions: [
      [
        'Load fr',
        (f) =>
          (async () => {
            const i = new MsI18n('fr');
            await i.loadBundle('fr', async () => ({
              selectAll: 'Tout sélectionner',
            }));
            return i.t('selectAll');
          })(),
      ],
    ],
  },
);
