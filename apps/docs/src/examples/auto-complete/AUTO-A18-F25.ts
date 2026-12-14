import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F25',
  'Lazy-loaded, tree-shakable locale bundles',
  'loadLocale fetches the strings of a locale on demand; English shows until the bundle resolves.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta'];
      f.loadLocale = async () => ({
        noResults: 'Sonuc yok',
        loading: 'Yukleniyor',
        error: 'Yuklenemedi',
        retry: 'Tekrar dene',
        clear: 'Temizle',
        results: (n) => `${n} sonuc`,
      });
      f.locale = 'tr';
    },
  },
);
