import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A09-F08',
  'Locale switching at run time',
  'Changing the locale keeps the content and redraws the text.',
  {
    setup: async ({ s, log, button }) => {
      button('Next image', () => {
        s.loop = true;
        s.next();
      });
      for (const locale of ['en', 'es'])
        button(locale, async () => {
          s.locale = locale;
          await new Promise((done) => setTimeout(done, 50));
          await s.updateComplete;
          log(`${locale}: ${s.text('viewerNext')}`);
        });
    },
    code: "button('Next image', () => { s.loop = true; s.next(); });\nfor (const locale of ['en', 'es']) button(locale, async () => { s.locale = locale; await new Promise((done) => setTimeout(done, 50)); await s.updateComplete; log(`${locale}: ${s.text('viewerNext')}`); });",
  },
);
