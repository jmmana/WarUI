import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A03-F01',
  'Minimum and maximum',
  'Amounts outside the minimum and maximum are reported.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['min', '10'],
        ['max', '500'],
        ['clamp', 'false'],
      ],
    ],
    readout: state,
    check: { type: '900', expect: 'Must be at most 500.' },
  },
);
