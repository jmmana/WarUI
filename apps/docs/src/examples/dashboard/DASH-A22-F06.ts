import {
  liveLanguage,
  sampleCatalogs,
} from '../../lib/dashboard-language-example.js';

export default liveLanguage(
  'DASH-A22-F06',
  'Tooltips with keyboard hints',
  'Chrome tooltips and their key names follow the catalog.',
  {
    code: '{ catalogs: { de: { dashKeyShift: "Umschalt" } } }',
    options: () => ({
      catalogs: { de: sampleCatalogs['de']!, fr: sampleCatalogs['fr']! },
    }),
    setup({ language, select, toggle, button }) {
      let target = '.grip';
      select('Locale', ['en', 'de', 'fr'], 'en', (value) =>
        language.setLocale(value),
      );
      toggle('Show shortcut hints', true, (value) =>
        language.setOptions({ showShortcutHints: value }),
      );
      select(
        'Control',
        ['.grip', '.handle'],
        target,
        (value) => (target = value),
      );
      button('Open tooltip', () => language.openTooltip(target));
    },
  },
);
