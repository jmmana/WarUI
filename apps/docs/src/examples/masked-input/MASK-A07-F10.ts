import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A07-F10',
  'Reduced motion',
  'Feedback animations stop when the system asks for reduced motion, or with motion=reduce.',
  {
    fields: [
      [
        ['mask', '999'],
        ['feedback-animation', 'shake'],
      ],
    ],
    controls: [
      {
        name: 'motion',
        label: 'Motion',
        type: 'select',
        default: 'reduce',
        options: ['reduce', 'auto', 'full'].map((v) => ({
          value: v,
          label: v,
        })),
      },
    ],
    props: (v) => ({ motion: String(v['motion']) as 'auto' }),
    readout: ([f]) => `motion=${f!.motion}`,
    check: { expect: 'motion=reduce' },
  },
);
