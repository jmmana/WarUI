import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A05-F06',
  'Sign colouring',
  'Negative and positive amounts take different colours and keep their sign.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['sign-colors', true],
        ['value', '-25'],
      ],
    ],
    readout: ([f]) => `sign=${f!.sign} ${f!.display(f!.value)}`,
    check: { expect: 'sign=negative -$25.00' },
  },
);
