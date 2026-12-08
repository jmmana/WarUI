import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A05-F11',
  'Responsive width and character count',
  'The field is as wide as its mask, or fills the container.',
  {
    fields: [
      [
        ['label', 'Sized to mask'],
        ['mask', '999-999'],
        ['auto-width', true],
      ],
      [
        ['label', 'Fills'],
        ['mask', '999'],
        ['full-width', true],
      ],
    ],
    readout: (f) => `size=${f[0]!.inputElement?.size} full=${f[1]!.fullWidth}`,
    check: { expect: 'size=7 full=true' },
  },
);
