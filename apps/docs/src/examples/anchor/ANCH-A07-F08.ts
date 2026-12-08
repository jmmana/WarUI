import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A07-F08',
  'Locale switching at run time',
  'Changing lang at run time updates texts and numbers.',
  {
    setup: ({ d, button }) => {
      d.backToTop = true;
      d.items = d.items?.map((item) => ({ ...item, amount: 9.5 }));
      for (const lang of ['en', 'es', 'de'])
        button(lang, () => {
          d.lang = lang;
        });
    },
    code: "d.backToTop = true;\nd.items = d.items?.map((item) => ({ ...item, amount: 9.5 }));\nfor (const lang of ['en', 'es', 'de'])\n  button(lang, () => { d.lang = lang; });",
  },
);
