import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A09-F03',
  'Locale number formatting',
  'Numbers in the panel and counter follow the locale.',
  {
    attributes: [
      ['mode', 'dock'],
      ['info-panel', true],
    ],
    setup: ({ s, button }) => {
      s.items = [{ ...s.items[0], size: 1234567.8 }];
      s.infoFields = ['title', 'size'];
      for (const locale of ['en-US', 'de-DE', 'en-IN'])
        button(locale, () => {
          s.locale = locale;
          s.open();
        });
    },
    code: "s.items = [{ ...s.items[0], size: 1234567.8 }];\ns.infoFields = ['title', 'size'];\nfor (const locale of ['en-US', 'de-DE', 'en-IN']) button(locale, () => { s.locale = locale; s.open(); });",
  },
);
