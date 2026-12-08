import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A09-F09',
  'Currency and unit localisation',
  'Amounts show as money or units in the locale form.',
  {
    attributes: [
      ['label', 'Type "t"'],
      ['lang', 'de-DE'],
      ['currency', 'EUR'],
    ],
    setup: (box) => {
      box.suggestions = [
        { label: 'Train ticket', amount: 49.9 },
        { label: 'Taxi ride', amount: 18 },
      ];
    },
    actions: [
      [
        'Euros (de-DE)',
        (box) => {
          box.lang = 'de-DE';
          box.currency = 'EUR';
          box.unit = '';
        },
      ],
      [
        'Dollars (en-US)',
        (box) => {
          box.lang = 'en-US';
          box.currency = 'USD';
          box.unit = '';
        },
      ],
      [
        'Kilometres as miles',
        (box) => {
          box.lang = 'en-US';
          box.currency = '';
          box.unit = 'kilometer';
          box.unitSystem = 'imperial';
        },
      ],
    ],
    readout: (box) =>
      `${box.lang} · ${box.currency || box.unit} ${box.unitSystem}`,
  },
);
