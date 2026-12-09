import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A09-F09',
  'Currency and unit localisation',
  'Prices and distances show the right symbols.',
  {
    attributes: [
      ['mode', 'dock'],
      ['info-panel', true],
      ['currency', 'USD'],
    ],
    setup: ({ s, button }) => {
      s.items = [{ ...s.items[0], price: 24.5 }];
      s.infoFields = ['title', 'price'];
      button('EUR in German', () => {
        s.currency = 'EUR';
        s.locale = 'de-DE';
        s.open();
      });
      button('Kilometres', () => {
        s.currency = '';
        s.unit = 'kilometer';
        s.open();
      });
      button('Imperial', () => {
        s.unitSystem = 'imperial';
        s.open();
      });
    },
    code: "s.items = [{ ...s.items[0], price: 24.5 }];\ns.infoFields = ['title', 'price'];\nbutton('EUR in German', () => { s.currency = 'EUR'; s.locale = 'de-DE'; s.open(); });\nbutton('Kilometres', () => { s.currency = ''; s.unit = 'kilometer'; s.open(); });\nbutton('Imperial', () => { s.unitSystem = 'imperial'; s.open(); });",
  },
);
