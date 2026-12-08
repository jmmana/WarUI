import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A07-F04',
  'Locale-aware badge & count formatting (Intl.NumberFormat)',
  'Badges show locale-formatted counts.',
  {
    setup: ({ d, button }) => {
      const format = (lang: string) => {
        d.lang = lang;
        d.primaryBadge = d.format.number(12345);
        d.items = [
          { id: 'a', label: 'Inbox', badge: d.format.number(1234567) },
        ];
        void d.show();
      };
      for (const lang of ['en-US', 'de-DE', 'es-CO'])
        button(lang, () => format(lang));
    },
    code: "const format = (lang: string) => {\n  d.lang = lang;\n  d.primaryBadge = d.format.number(12345);\n  d.items = [{ id: 'a', label: 'Inbox', badge: d.format.number(1234567) }];\n  void d.show();\n};\nfor (const lang of ['en-US', 'de-DE', 'es-CO'])\n  button(lang, () => format(lang));",
  },
);
