import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A09-F08',
  'Locale switching at run time',
  'Switching language keeps the slide.',
  {
    setup: ({ s, log, button }) => {
      for (const locale of ['en', 'es'])
        button(locale, () => {
          s.locale = locale;
          s.open(2);
        });
      button('Index', () => log(s.index));
    },
    code: "for (const locale of ['en', 'es']) button(locale, () => { s.locale = locale; s.open(2); });\nbutton('Index', () => log(s.index));",
  },
);
