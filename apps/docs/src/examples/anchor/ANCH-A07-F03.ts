import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A07-F03',
  'Locale number formatting',
  'Counts follow the language of the element.',
  {
    setup: ({ d, button }) => {
      d.items = d.items?.map((item, i) => ({ ...item, count: 1234567 + i }));
      for (const lang of ['en-US', 'de-DE', 'es-CO'])
        button(lang, () => {
          d.lang = lang;
        });
    },
    code: "d.items = d.items?.map((item, i) => ({ ...item, count: 1234567 + i }));\nfor (const lang of ['en-US', 'de-DE', 'es-CO'])\n  button(lang, () => { d.lang = lang; });",
  },
);
