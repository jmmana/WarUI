import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A01-F10',
  'Allowed currencies and defaults',
  'The selector offers only the allowed currencies, favourites first.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['currency-selector', true],
        ['allowed-currencies', 'USD EUR COP'],
        ['favorite-currencies', 'COP'],
      ],
    ],
    readout: ([f]) => f!.currencies.join(),
    check: { expect: 'COP,USD,EUR' },
  },
);
