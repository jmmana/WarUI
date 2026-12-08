import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A09-F10',
  'Locale-aware sorting and labels',
  'Detail names sort by the locale and large numbers abbreviate.',
  {
    attributes: [
      ['mode', 'dock'],
      ['info-panel', true],
      ['collator', true],
    ],
    setup: ({ s, button }) => {
      s.items = [{ ...s.items[0], Zon: 'Zeta', Öppet: 'ja', size: 98000000 }];
      s.infoFields = ['Zon', 'Öppet', 'size'];
      button('Swedish', () => {
        s.locale = 'sv';
        s.open();
      });
      button('German', () => {
        s.locale = 'de';
        s.open();
      });
      button('Abbreviate', () => {
        s.abbreviate = !s.abbreviate;
        s.open();
      });
    },
    code: "s.items = [{ ...s.items[0], Zon: 'Zeta', Öppet: 'ja', size: 98000000 }];\ns.infoFields = ['Zon', 'Öppet', 'size'];\nbutton('Swedish', () => { s.locale = 'sv'; s.open(); });\nbutton('German', () => { s.locale = 'de'; s.open(); });\nbutton('Abbreviate', () => { s.abbreviate = !s.abbreviate; s.open(); });",
  },
);
