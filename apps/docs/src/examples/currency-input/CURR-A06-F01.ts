import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A06-F01',
  'Exchange-rate conversion',
  'The host supplies the rates; convertedValue and the hint follow every change.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['convert-to', 'EUR'],
        ['rates', '{"USD":1,"EUR":0.9}'],
      ],
    ],
    readout: ([f]) => `converted=${f!.convertedValue}`,
    check: { type: '200', expect: 'converted=180' },
  },
);
