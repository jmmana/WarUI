import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A01-F08',
  'Currencies with unusual decimals',
  'Currencies with zero or three decimals round correctly as typed.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['currency', 'JPY'],
      ],
    ],
    readout: state,
    check: { type: '1234.6', expect: 'value=1235 shown=¥1,235' },
  },
);
