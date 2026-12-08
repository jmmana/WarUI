import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A01-F10',
  'Unmasked and typed value',
  'The masked text, the raw characters and the typed Date stay in step, and the form receives the typed value.',
  {
    fields: [
      [
        ['preset', 'date'],
        ['lang', 'en-GB'],
        ['submit-value', 'typed'],
        ['name', 'when'],
      ],
    ],
    readout: ([f]) =>
      `value=${f!.value} raw=${f!.rawValue} typed=${f!.typedValue instanceof Date ? 'Date ' + (f!.typedValue as Date).getFullYear() : f!.typedValue}`,
    check: {
      type: '31012030',
      expect: 'value=31/01/2030 raw=31012030 typed=Date 2030',
    },
  },
);
