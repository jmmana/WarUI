import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A01-F07',
  'Default, initial and reset value',
  'An empty field starts at its default value and reset() restores it.',
  {
    fields: [
      [
        ['label', 'Amount'],
        ['default-value', '5'],
      ],
    ],
    actions: [['reset()', (f) => f[0]!.reset()]],
    readout: (f) => `value: ${f[0]!.value}`,
  },
);
