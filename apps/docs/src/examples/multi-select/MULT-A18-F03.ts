import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { MsI18n, msFallbackChain } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A18-F03',
  'Locale fallback chain for partial bundles',
  'es-MX falls back to es and then to English for keys it does not define.',
  [['locale', 'es']],
  {
    actions: [
      ['Chain', (f) => msFallbackChain('es-MX')],
      [
        'Translate',
        (f) =>
          new MsI18n('es-MX', {
            bundles: { 'es-MX': { clearAll: 'Limpiar' } },
          }).t('clearAll') +
          ' / ' +
          new MsI18n('es-MX', { bundles: { 'es-MX': {} } }).t('selectAll'),
      ],
    ],
  },
);
