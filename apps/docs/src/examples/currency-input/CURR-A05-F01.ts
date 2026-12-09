import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A05-F01',
  'Prefix and suffix addons',
  'Adornments add text before and after the amount without changing it.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['start-adornment', 'Total'],
        ['end-adornment', 'per month'],
        ['value', '1234.5'],
      ],
    ],
    readout: state,
    check: { expect: 'value=1234.5' },
  },
);
