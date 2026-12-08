import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A09-F07',
  'Plural-aware messages',
  'Counted messages use the plural form of the language.',
  {
    setup: async ({ s, log, button }) => {
      for (const locale of ['en', 'es'])
        button(locale, async () => {
          s.locale = locale;
          await new Promise((done) => setTimeout(done, 50));
          log(
            [0, 1, 5].map((count) => s.text('kitItems', { count })).join(' | '),
          );
        });
    },
    code: "for (const locale of ['en', 'es']) button(locale, async () => { s.locale = locale; await new Promise((done) => setTimeout(done, 50)); log([0, 1, 5].map((count) => s.text('kitItems', { count })).join(' | ')); });",
  },
);
