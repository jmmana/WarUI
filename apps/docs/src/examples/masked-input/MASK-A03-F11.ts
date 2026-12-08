import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A03-F11',
  'Licence keys and serial numbers',
  'Serial keys are grouped, skip 0, O, 1 and I, and pasting drops the separators.',
  {
    fields: [
      [
        ['preset', 'serial'],
        ['groups', '4-4-4'],
      ],
    ],
    readout: ([f]) => `value=${f!.value} key=${f!.typedValue}`,
    check: {
      type: 'ab0cd o23 efgh2',
      expect: 'value=ABCD-23EF-GH2 key=ABCD23EFGH2',
    },
  },
);
