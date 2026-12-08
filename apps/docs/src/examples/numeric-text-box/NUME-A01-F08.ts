import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A01-F08',
  'Null, zero and empty handling',
  'Empty is null, zero stays zero.',
  {
    fields: [
      [
        ['label', 'Quantity'],
        ['value', '0'],
      ],
    ],
    actions: [['clear()', (f) => f[0]!.clear()]],
    readout: (f) => `value: ${JSON.stringify(f[0]!.value)}`,
  },
);
