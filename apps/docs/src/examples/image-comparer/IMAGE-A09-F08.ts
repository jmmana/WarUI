import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A09-F08',
  'Locale switching at run time',
  'Changing the locale keeps the content and redraws the text.',
  {
    setup: async ({ s, log, button }) => {
      button('Move divider', () => {
        s.setPosition(s.position === 70 ? 30 : 70);
      });
      for (const locale of ['en', 'es'])
        button(locale, async () => {
          s.locale = locale;
          await new Promise((done) => setTimeout(done, 50));
          await s.updateComplete;
          log(`${locale}: ${s.text('comparerBefore')}`);
        });
    },
    code: "button('Move divider', () => { s.setPosition(s.position === 70 ? 30 : 70); });\nfor (const locale of ['en', 'es']) button(locale, async () => { s.locale = locale; await new Promise((done) => setTimeout(done, 50)); await s.updateComplete; log(`${locale}: ${s.text('comparerBefore')}`); });",
  },
);
