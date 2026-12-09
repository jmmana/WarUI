import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A01-F08',
  'Pattern-based validation of input',
  'Characters the pattern does not accept are refused, announced and reported, and typing continues.',
  {
    fields: [
      [
        ['mask', 'aa-999'],
        ['reject-feedback', true],
        ['feedback-animation', 'shake'],
      ],
    ],
    readout: (f) => `${state(f)} rejected=${f[0]!.getStats().reject}`,
    check: {
      type: '1ab#12',
      expect: 'value=ab-12 raw=ab12 partial rejected=2',
    },
  },
);
