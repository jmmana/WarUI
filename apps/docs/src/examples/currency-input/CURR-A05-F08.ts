import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A05-F08',
  'Read-only formatted display',
  'plaintext shows the formatted amount with no editing.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['plaintext', true],
        ['value', '1234.5'],
      ],
    ],
    readout: state,
    check: { expect: '$1,234.50' },
  },
);
