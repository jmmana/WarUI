import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A11-F03',
  'Large and precise values',
  'Large amounts keep every typed digit as a decimal string.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value-type', 'string'],
      ],
    ],
    readout: ([f]) => f!.getDecimal() ?? '',
    check: { type: '12345678901234567.89', expect: '12345678901234567.89' },
  },
);
