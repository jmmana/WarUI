import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A02-F08',
  'Shorthand entry',
  'Suffixes k, m and b expand on leaving the field.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['shortcuts', true],
      ],
    ],
    readout: state,
    check: { type: '2.5m', expect: 'value=2500000 shown=$2,500,000.00' },
  },
);
