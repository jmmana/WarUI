import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A04-F06',
  'Partial display and redaction',
  'Away from the field only the last four digits are readable; focusing shows the whole value.',
  {
    fields: [
      [
        ['preset', 'card'],
        ['visible-chars', '4'],
        ['default-value', '4111 1111 1111 1111'],
      ],
    ],
    readout: ([f]) =>
      `shown=${f!.inputElement?.value} kept=${f!.rawValue.length}`,
    check: { expect: 'shown=•••• •••• •••• 1111 kept=16' },
  },
);
