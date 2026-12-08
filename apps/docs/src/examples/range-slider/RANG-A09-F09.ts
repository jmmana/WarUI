import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A09-F09',
  'Currency and unit localisation',
  'Currencies and units show the right symbol and placement.',
  {
    attributes: [
      ['label', 'Cost'],
      ['value', '20,80'],
      ['currency', 'USD'],
    ],
    setup: ({ s, button }) => {
      button('EUR in German', () => {
        s.currency = 'EUR';
        s.locale = 'de-DE';
      });
      button('JPY', () => {
        s.currency = 'JPY';
        s.locale = 'ja-JP';
      });
      button('Kilometres', () => {
        s.currency = '';
        s.unit = 'km';
        s.locale = 'en-GB';
      });
    },
    code: "button('EUR in German', () => { s.currency = 'EUR'; s.locale = 'de-DE'; });\nbutton('JPY', () => { s.currency = 'JPY'; s.locale = 'ja-JP'; });\nbutton('Kilometres', () => { s.currency = ''; s.unit = 'km'; s.locale = 'en-GB'; });",
  },
);
