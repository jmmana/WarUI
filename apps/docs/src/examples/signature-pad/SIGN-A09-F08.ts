import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A09-F08',
  'Locale switching at run time',
  'Changing the locale keeps the content and redraws the text.',
  {
    setup: async ({ s, log, button }) => {
      button('Sign', () => {
        s.addStroke([
          [60, 130],
          [120, 40],
          [180, 140],
          [260, 70],
          [340, 120],
          [420, 90],
        ]);
      });
      for (const locale of ['en', 'es'])
        button(locale, async () => {
          s.locale = locale;
          await new Promise((done) => setTimeout(done, 50));
          await s.updateComplete;
          log(`${locale}: ${s.text('signatureSignHere')}`);
        });
    },
    code: "button('Sign', () => { s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]); });\nfor (const locale of ['en', 'es']) button(locale, async () => { s.locale = locale; await new Promise((done) => setTimeout(done, 50)); await s.updateComplete; log(`${locale}: ${s.text('signatureSignHere')}`); });",
  },
);
