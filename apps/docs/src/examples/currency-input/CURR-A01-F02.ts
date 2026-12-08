import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A01-F02',
  'Minor units per currency',
  'Euros show two decimals, yen none and Kuwaiti dinars three.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['label', 'Euro'],
        ['currency', 'EUR'],
        ['value', '5'],
      ],
      [
        ['locale', 'en-US'],
        ['label', 'Yen'],
        ['currency', 'JPY'],
        ['value', '5'],
      ],
      [
        ['locale', 'en-US'],
        ['label', 'Dinar'],
        ['currency', 'KWD'],
        ['value', '5'],
      ],
    ],
    readout: (f) => f.map((x) => x.minorUnitDigits).join(' '),
    check: { expect: '2 0 3' },
  },
);
