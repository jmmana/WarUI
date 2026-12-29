import {
  liveLanguage,
  sampleCatalogs,
} from '../../lib/dashboard-language-example.js';

export default liveLanguage(
  'DASH-A22-F24',
  'Headers that fit long labels',
  'Labels shrink to icons and then move into a menu as the panel narrows.',
  {
    code: "{ actionLabelMode: 'auto' }",
    options: () => ({ catalogs: { de: sampleCatalogs['de']! } }),
    setup({ s, language, select, range }) {
      s.maxHeaderActions = 3;
      s.items = [
        {
          id: 'a',
          title: 'Umsatzentwicklung',
          x: 0,
          y: 0,
          w: 6,
          h: 3,
          actions: [
            { id: 'export', label: 'Exportieren', icon: '⇩' },
            { id: 'refresh', label: 'Aktualisieren', icon: '↻' },
            { id: 'settings', label: 'Einstellungen', icon: '⚙' },
          ],
        },
      ];
      select('Locale', ['en', 'de', 'fi', 'ja'], 'de', (value) =>
        language.setLocale(value),
      );
      select('Label mode', ['auto', 'icon', 'label'], 'auto', (value) =>
        language.setOptions({ actionLabelMode: value as 'icon' }),
      );
      range(
        'Panel width',
        320,
        960,
        960,
        (value) => (s.containerWidth = value),
      );
      language.setLocale('de');
    },
  },
);
