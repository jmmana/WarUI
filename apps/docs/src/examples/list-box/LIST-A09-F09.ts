import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A09-F09',
  'Currency and unit localisation',
  'Currencies and units show the right symbol and placement.',
  {
    attributes: [
      ['label', 'Prices'],
      ['currency', 'USD'],
    ],
    setup: ({ s, button }) => {
      s.items = [
        { value: 'a', text: 'Taxi', amount: 12.5 },
        { value: 'b', text: 'Train', amount: 42 },
      ];
      button('EUR in German', () => {
        s.currency = 'EUR';
        s.locale = 'de-DE';
      });
      button('Kilometres', () => {
        s.currency = '';
        s.unit = 'kilometer';
      });
      button('Imperial', () => {
        s.unitSystem = 'imperial';
      });
    },
    code: "s.items = [{ value: 'a', text: 'Taxi', amount: 12.5 }, { value: 'b', text: 'Train', amount: 42 }];\nbutton('EUR in German', () => { s.currency = 'EUR'; s.locale = 'de-DE'; });\nbutton('Kilometres', () => { s.currency = ''; s.unit = 'kilometer'; });\nbutton('Imperial', () => { s.unitSystem = 'imperial'; });",
  },
);
