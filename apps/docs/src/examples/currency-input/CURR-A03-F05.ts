import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A03-F05',
  'Digit limits',
  'Whole digits and decimals are limited separately.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['max-integer-digits', '4'],
        ['decimals', '2'],
      ],
    ],
    readout: state,
    check: { type: '12345.678', expect: 'Largest number of whole digits: 4' },
  },
);
