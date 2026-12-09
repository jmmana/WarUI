import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A09-F03',
  'Locale number formatting',
  'Numbers follow the locale.',
  {
    setup: ({ s, log, button }) => {
      button('Format', () => {
        for (const locale of ['en-US', 'de-DE', 'fr-FR']) {
          s.locale = locale;
          log(`${locale}: ${s.format(1234567.5)}`);
        }
      });
    },
    code: "button('Format', () => { for (const locale of ['en-US', 'de-DE', 'fr-FR']) { s.locale = locale; log(`${locale}: ${s.format(1234567.5)}`); } });",
  },
);
