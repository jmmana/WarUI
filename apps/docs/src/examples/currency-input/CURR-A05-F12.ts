import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A05-F12',
  'Converted amount hint',
  'The amount in a second currency shows under the field, using your rates.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['convert-to', 'EUR'],
        ['rates', '{"USD":1,"EUR":0.9}'],
        ['value', '100'],
      ],
    ],
    readout: ([f]) => `converted=${f!.convertedValue}`,
    check: { expect: 'converted=90' },
  },
);
