import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A05-F09',
  'Inline validation animations',
  'A refused character shakes or pulses the field briefly; the effect is off with reduced motion and the refusal is also announced.',
  {
    fields: [
      [
        ['mask', '999'],
        ['feedback-animation', 'shake'],
        ['reject-feedback', true],
      ],
    ],
    controls: [
      {
        name: 'effect',
        label: 'Effect',
        type: 'select',
        default: 'shake',
        options: ['shake', 'pulse'].map((v) => ({ value: v, label: v })),
      },
    ],
    props: (v) => ({ feedbackAnimation: String(v['effect']) as 'shake' }),
    readout: ([f]) => `effect=${f!.getAttribute('data-feedback') ?? 'none'}`,
    check: { type: 'x', expect: 'effect=shake' },
  },
);
