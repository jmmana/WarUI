import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A03-F08',
  'Currency and numeric masks',
  'Thousands are grouped while typing following the locale, with a sign, decimals and a numeric value.',
  {
    fields: [
      [
        ['preset', 'currency'],
        ['currency', 'EUR'],
        ['lang', 'de-DE'],
      ],
    ],
    readout: ([f]) => `value=${f!.value} number=${f!.typedValue}`,
    check: {
      type: '-1234567,5',
      expect: 'value=-1.234.567,5 number=-1234567.5',
    },
  },
);
