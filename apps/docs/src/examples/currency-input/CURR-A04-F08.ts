import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A04-F08',
  'Embedded currency selector',
  'A selector inside the field changes the currency; favourites come first.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['currency-selector', true],
        ['favorite-currencies', 'EUR GBP'],
        ['value', '1234.5'],
      ],
    ],
    readout: state,
    check: {
      run: ([f]) => {
        f!.changeCurrency('EUR');
      },
      expect: '€',
    },
  },
);
