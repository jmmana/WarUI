import {
  liveLanguage,
  sampleCatalogs,
} from '../../lib/dashboard-language-example.js';

export default liveLanguage(
  'DASH-A22-F09',
  'Switch language at run time',
  'Text, digits and direction change; positions and focus stay.',
  {
    code: '{ coupleDirection: true }',
    options: () => ({
      coupleDirection: true,
      catalogs: {
        de: sampleCatalogs['de']!,
        he: { dashLabel: 'לוח' },
        ar: { dashLabel: 'لوحة' },
        ja: { dashLabel: 'ダッシュボード' },
      },
    }),
    setup({ language, select, toggle, watch }) {
      select('Language', ['en', 'de', 'ar', 'he', 'ja'], 'en', (value) =>
        language.setLocale(value),
      );
      toggle('Couple direction to locale', true, (value) =>
        language.setOptions({ coupleDirection: value }),
      );
      watch('war-locale-change');
    },
  },
);
