import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A09-F03',
  'Locale number formatting',
  'Sizes in the text alternative follow the number format of the locale.',
  {
    setup: ({ s, log, button }) => {
      s.textAlternative = 'visible';
      s.numberFormat = { minimumFractionDigits: 1 };
      for (const locale of ['en', 'de', 'fr'])
        button(locale, async () => {
          s.locale = locale;
          await new Promise((done) => setTimeout(done, 200));
          log(s.asText()[0]);
        });
    },
    code: "s.textAlternative = 'visible';\ns.numberFormat = { minimumFractionDigits: 1 };\nfor (const locale of ['en', 'de', 'fr']) button(locale, async () => { s.locale = locale; await new Promise((done) => setTimeout(done, 200)); log(s.asText()[0]); });",
  },
);
