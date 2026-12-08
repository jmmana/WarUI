import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A09-F03',
  'Locale number formatting',
  'Numbers follow the locale, with compact notation.',
  {
    setup: ({ s, log, button }) => {
      for (const locale of ['en-US', 'de-DE', 'en-IN'])
        button(locale, () => {
          s.locale = locale;
          log(s.format(1234567.5));
        });
      button('Compact', () => {
        s.abbreviate = true;
        log(s.format(1234567));
      });
    },
    code: "for (const locale of ['en-US', 'de-DE', 'en-IN']) button(locale, () => { s.locale = locale; log(s.format(1234567.5)); });\nbutton('Compact', () => { s.abbreviate = true; log(s.format(1234567)); });",
  },
);
