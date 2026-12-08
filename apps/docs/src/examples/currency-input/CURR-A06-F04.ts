import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A06-F04',
  'Splitting and allocation',
  'Parts of an amount always add up: split by count or ratio without losing a cent.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value', '100'],
      ],
    ],
    readout: ([f]) => f!.allocate(3).join(' + '),
    check: { expect: '33.34 + 33.33 + 33.33' },
  },
);
