import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A01-F03',
  'Value types',
  'The same amount is read as a number, a decimal string or an integer of minor units.',
  {
    fields: [[['locale', 'en-US']]],
    readout: ([f]) =>
      `number=${f!.value} string=${f!.getDecimal()} minor=${f!.minorUnits}`,
    check: { type: '12.34', expect: 'number=12.34 string=12.34 minor=1234' },
  },
);
