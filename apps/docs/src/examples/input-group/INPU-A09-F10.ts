import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A09-F10',
  'Locale-aware sorting and labels',
  "Suggestions sort by the locale's collation rules.",
  {
    attributes: [
      ['label', 'Type "z" or "a"'],
      ['locale', 'de'],
    ],
    setup: ({ g, button }) => {
      g.suggestions = ['Zebra az', 'Äpfel z', 'Apfel z', 'Öl az'];
      for (const locale of ['de', 'sv'])
        button(locale, () => (g.locale = locale));
    },
    code: "g.suggestions = ['Zebra az', '\u00c4pfel z', 'Apfel z', '\u00d6l az'];\nfor (const locale of ['de', 'sv']) button(locale, () => (g.locale = locale));",
  },
);
