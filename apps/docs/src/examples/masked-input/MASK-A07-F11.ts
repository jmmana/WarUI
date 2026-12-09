import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A07-F11',
  'Touch and magnification',
  'Large sizes give finger sized targets and the layout wraps without sideways scrolling.',
  {
    fields: [
      [
        ['mask', '999-999'],
        ['size', 'xl'],
        ['clearable', true],
        ['full-width', true],
      ],
    ],
    readout: ([f]) => `${f!.size} ${f!.fullWidth}`,
    check: { expect: 'xl true' },
  },
);
