import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A03-F12',
  'Invalid input state',
  'Text that is not an amount is reported with a clear message.',
  {
    fields: [[['locale', 'en-US']]],
    readout: ([f]) => f!.validationText,
    check: { type: '1..2.3', expect: 'Enter a valid number.' },
  },
);
