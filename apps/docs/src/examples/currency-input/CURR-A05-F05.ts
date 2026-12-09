import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A05-F05',
  'Compact display',
  'Large amounts shorten to a compact form; the exact value is kept.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['abbreviate', true],
        ['value', '2500000'],
      ],
    ],
    readout: state,
    check: { expect: '2.5M' },
  },
);
