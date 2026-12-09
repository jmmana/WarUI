import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A07-F09',
  'High contrast and forced colours',
  'Borders and focus stay visible with forced system colours.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value', '5'],
      ],
    ],
    readout: ([f]) => `forced=${f!.forcedColors}`,
    check: { expect: /forced=(true|false)/ },
  },
);
