import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A03-F11',
  'Cross-field relations',
  'The payment must not exceed the balance; either field changing checks again.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['label', 'Payment'],
        ['link', 'curr-balance'],
        ['depends-on', 'lte'],
      ],
      [
        ['locale', 'en-US'],
        ['label', 'Balance'],
        ['id', 'curr-balance'],
        ['value', '100'],
      ],
    ],
    readout: ([f]) => `valid=${f!.validate()} ${f!.validationText}`,
    check: { type: '150', expect: /valid=false/ },
  },
);
