import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A09-F03',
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
