import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A03-F04',
  'Sign and zero rules',
  'Zero and negative amounts can each be forbidden.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['no-zero', true],
        ['allow-negative', 'false'],
      ],
    ],
    readout: state,
    check: { type: '0', expect: 'Enter an amount other than zero.' },
  },
);
