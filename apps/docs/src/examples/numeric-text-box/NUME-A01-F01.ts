import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A01-F01',
  'Typed and bound value',
  'The value is a number or null.',
  {
    fields: [
      [
        ['label', 'Quantity'],
        ['value', '5'],
      ],
    ],
    readout: (f) =>
      `value: ${f[0]!.value} (${f[0]!.value === null ? 'null' : typeof f[0]!.value})`,
  },
);
